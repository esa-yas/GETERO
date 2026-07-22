"""Meeting summary agent — heuristic extraction with optional LLM polish."""

from __future__ import annotations

import json
from dataclasses import dataclass
from typing import Any

from app.logging_config import get_logger
from app.services.llm import LLMService, get_llm_service
from app.services.meeting_summary import MeetingSummary, summarize_transcript

logger = get_logger(__name__)


@dataclass(slots=True)
class MeetingAgentResult:
    """Structured meeting output for API and workflow consumers."""

    summary: MeetingSummary
    polished_abstract: str | None = None
    mocked: bool = False

    def to_dict(self) -> dict[str, Any]:
        payload = self.summary.to_dict()
        if self.polished_abstract:
            payload["polished_abstract"] = self.polished_abstract
        payload["mocked"] = self.mocked
        return payload


class MeetingAgent:
    """Summarizes transcripts and optionally refines the abstract via LLM."""

    def __init__(self, llm: LLMService | None = None) -> None:
        self.llm = llm or get_llm_service()

    async def run(
        self,
        transcript: str,
        *,
        title: str | None = None,
        polish: bool = True,
        words_per_minute: int = 140,
    ) -> MeetingAgentResult:
        summary = summarize_transcript(
            transcript,
            title=title,
            words_per_minute=words_per_minute,
        )
        polished: str | None = None
        mocked = False

        if polish:
            polished, mocked = await self._polish_abstract(summary, transcript)

        logger.info(
            "meeting_agent_complete",
            title=summary.title,
            actions=len(summary.action_items),
            decisions=len(summary.decisions),
            mocked=mocked,
        )
        return MeetingAgentResult(
            summary=summary,
            polished_abstract=polished,
            mocked=mocked,
        )

    async def run_batch(
        self,
        transcripts: list[dict[str, str]],
        *,
        polish: bool = False,
    ) -> list[MeetingAgentResult]:
        """Process multiple transcripts; polish disabled by default for cost."""
        results: list[MeetingAgentResult] = []
        for item in transcripts:
            results.append(
                await self.run(
                    item["transcript"],
                    title=item.get("title"),
                    polish=polish,
                )
            )
        return results

    async def _polish_abstract(
        self,
        summary: MeetingSummary,
        transcript: str,
    ) -> tuple[str, bool]:
        excerpt = transcript.strip()
        if len(excerpt) > 4_000:
            excerpt = excerpt[:4_000] + "\n… [truncated]"

        system = (
            "You are Getero Meeting Copilot. Rewrite the meeting abstract to be "
            "clear, executive-friendly, and under 120 words. Preserve factual "
            "details; do not invent attendees or decisions."
        )
        user = (
            f"Title: {summary.title}\n"
            f"Draft abstract: {summary.abstract}\n"
            f"Action items: {json.dumps(summary.action_items)}\n"
            f"Decisions: {json.dumps(summary.decisions)}\n\n"
            f"Transcript excerpt:\n{excerpt}"
        )
        result = await self.llm.complete(system=system, user=user, max_tokens=256)
        return result.content, result.mocked


def get_meeting_agent() -> MeetingAgent:
    return MeetingAgent()
