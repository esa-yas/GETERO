"""Batch sentiment agent for support queues and CRM inboxes."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

from app.logging_config import get_logger
from app.services.llm import LLMService, get_llm_service
from app.services.sentiment import (
    IntentLabel,
    SentimentLabel,
    SentimentResult,
    batch_classify,
    classify_sentiment,
    summarize_batch,
)

logger = get_logger(__name__)


@dataclass(slots=True)
class QueueItem:
    """A single message in a support or CRM queue."""

    id: str
    text: str
    channel: str | None = None
    customer_id: str | None = None
    metadata: dict[str, Any] = field(default_factory=dict)


@dataclass(slots=True)
class QueueItemResult:
    """Classification result for one queue item."""

    item: QueueItem
    sentiment: SentimentResult
    priority: int = 0
    tags: list[str] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.item.id,
            "channel": self.item.channel,
            "customer_id": self.item.customer_id,
            "priority": self.priority,
            "tags": self.tags,
            "sentiment": self.sentiment.to_dict(),
            "metadata": self.item.metadata,
        }


@dataclass(slots=True)
class SentimentQueueReport:
    """Aggregate report for a processed support queue."""

    items: list[QueueItemResult]
    summary: dict[str, Any]
    escalations: list[QueueItemResult] = field(default_factory=list)
    mocked: bool = False

    def to_dict(self) -> dict[str, Any]:
        return {
            "summary": self.summary,
            "escalations": [e.to_dict() for e in self.escalations],
            "items": [i.to_dict() for i in self.items],
            "mocked": self.mocked,
        }


class SentimentAgent:
    """Classifies support-queue messages and surfaces escalation candidates."""

    ESCALATION_INTENTS = frozenset(
        {IntentLabel.CHURN_RISK, IntentLabel.COMPLAINT, IntentLabel.BILLING}
    )

    def __init__(self, llm: LLMService | None = None) -> None:
        self.llm = llm or get_llm_service()

    async def run(
        self,
        items: list[QueueItem],
        *,
        generate_digest: bool = False,
    ) -> SentimentQueueReport:
        if not items:
            return SentimentQueueReport(
                items=[],
                summary=summarize_batch([]),
                escalations=[],
                mocked=False,
            )

        sentiments = batch_classify([i.text for i in items])
        results: list[QueueItemResult] = []
        escalations: list[QueueItemResult] = []

        for item, sentiment in zip(items, sentiments, strict=True):
            priority = self._priority(sentiment)
            tags = self._tags(sentiment)
            row = QueueItemResult(
                item=item,
                sentiment=sentiment,
                priority=priority,
                tags=tags,
            )
            results.append(row)
            if self._should_escalate(sentiment, priority):
                escalations.append(row)

        escalations.sort(key=lambda r: r.priority, reverse=True)
        results.sort(key=lambda r: r.priority, reverse=True)
        summary = summarize_batch(sentiments)
        summary["escalation_count"] = len(escalations)
        summary["high_priority_count"] = sum(1 for r in results if r.priority >= 70)

        mocked = False
        if generate_digest and escalations:
            digest, mocked = await self._digest(escalations[:10], summary)
            summary["digest"] = digest

        logger.info(
            "sentiment_agent_complete",
            count=len(items),
            escalations=len(escalations),
            mocked=mocked,
        )
        return SentimentQueueReport(
            items=results,
            summary=summary,
            escalations=escalations,
            mocked=mocked,
        )

    async def classify_one(self, item: QueueItem) -> QueueItemResult:
        sentiment = classify_sentiment(item.text)
        return QueueItemResult(
            item=item,
            sentiment=sentiment,
            priority=self._priority(sentiment),
            tags=self._tags(sentiment),
        )

    def _priority(self, sentiment: SentimentResult) -> int:
        """Map sentiment + intent to a 0–100 queue priority score."""
        base = 30
        if sentiment.intent == IntentLabel.CHURN_RISK:
            base = 95
        elif sentiment.intent == IntentLabel.COMPLAINT:
            base = 75
        elif sentiment.intent == IntentLabel.BILLING:
            base = 65
        elif sentiment.intent == IntentLabel.REQUEST:
            base = 45

        if sentiment.label == SentimentLabel.NEGATIVE:
            base = min(100, base + 15)
        elif sentiment.label == SentimentLabel.MIXED:
            base = min(100, base + 8)
        elif sentiment.label == SentimentLabel.POSITIVE:
            base = max(10, base - 10)

        confidence_boost = int((sentiment.confidence - 0.5) * 20)
        return max(0, min(100, base + confidence_boost))

    def _tags(self, sentiment: SentimentResult) -> list[str]:
        tags = [sentiment.label.value, sentiment.intent.value]
        if sentiment.intent == IntentLabel.CHURN_RISK:
            tags.append("save-team")
        if sentiment.label == SentimentLabel.NEGATIVE:
            tags.append("negative-tone")
        if sentiment.negative_hits:
            tags.append("keyword-alert")
        return tags

    def _should_escalate(self, sentiment: SentimentResult, priority: int) -> bool:
        if sentiment.intent in self.ESCALATION_INTENTS:
            return True
        if sentiment.label == SentimentLabel.NEGATIVE and priority >= 60:
            return True
        return priority >= 80

    async def _digest(
        self,
        escalations: list[QueueItemResult],
        summary: dict[str, Any],
    ) -> tuple[str, bool]:
        lines = []
        for row in escalations:
            preview = row.item.text.strip().replace("\n", " ")
            if len(preview) > 120:
                preview = preview[:117] + "..."
            lines.append(
                f"- [{row.item.id}] {row.sentiment.intent.value} / "
                f"{row.sentiment.label.value}: {preview}"
            )
        system = (
            "You are Getero Support Copilot. Summarize the escalation queue "
            "in 3–5 bullet points for a team lead. Highlight churn-risk and billing issues."
        )
        user = (
            f"Queue summary stats: {summary}\n\n"
            f"Top escalations:\n" + "\n".join(lines)
        )
        result = await self.llm.complete(system=system, user=user, max_tokens=400)
        return result.content, result.mocked


def get_sentiment_agent() -> SentimentAgent:
    return SentimentAgent()
