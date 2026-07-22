"""Lightweight sentiment and intent classification for support / CRM text.

Rule- and lexicon-based so the AI service can classify tickets and chat
messages without calling an external LLM. Useful as a fallback and for unit
tests / offline demos.
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from enum import Enum


class SentimentLabel(str, Enum):
    POSITIVE = "positive"
    NEUTRAL = "neutral"
    NEGATIVE = "negative"
    MIXED = "mixed"


class IntentLabel(str, Enum):
    QUESTION = "question"
    COMPLAINT = "complaint"
    PRAISE = "praise"
    REQUEST = "request"
    CHURN_RISK = "churn_risk"
    BILLING = "billing"
    OTHER = "other"


POSITIVE_WORDS = {
    "great",
    "excellent",
    "love",
    "amazing",
    "happy",
    "thanks",
    "thank",
    "awesome",
    "helpful",
    "fast",
    "smooth",
    "impressed",
    "delighted",
    "wonderful",
    "perfect",
    "good",
    "appreciate",
    "satisfied",
}

NEGATIVE_WORDS = {
    "bad",
    "terrible",
    "hate",
    "awful",
    "slow",
    "broken",
    "bug",
    "issue",
    "problem",
    "angry",
    "frustrated",
    "disappointed",
    "cancel",
    "refund",
    "overcharged",
    "useless",
    "fail",
    "failed",
    "error",
    "crash",
    "outage",
}

CHURN_PHRASES = (
    "cancel subscription",
    "cancel my",
    "switching to",
    "looking at alternatives",
    "not renewing",
    "want a refund",
    "closing our account",
)

BILLING_PHRASES = (
    "invoice",
    "billing",
    "payment",
    "charge",
    "overcharged",
    "receipt",
    "refund",
    "subscription",
    "upgrade",
    "downgrade",
)

REQUEST_PHRASES = (
    "can you",
    "could you",
    "please",
    "need help",
    "i need",
    "we need",
    "would like",
)


@dataclass(slots=True)
class SentimentResult:
    label: SentimentLabel
    score: float  # -1.0 .. 1.0
    positive_hits: list[str]
    negative_hits: list[str]
    intent: IntentLabel
    confidence: float

    def to_dict(self) -> dict:
        return {
            "label": self.label.value,
            "score": round(self.score, 4),
            "positive_hits": self.positive_hits,
            "negative_hits": self.negative_hits,
            "intent": self.intent.value,
            "confidence": round(self.confidence, 4),
        }


_TOKEN_RE = re.compile(r"[a-z0-9']+")


def tokenize(text: str) -> list[str]:
    return _TOKEN_RE.findall(text.lower())


def classify_sentiment(text: str) -> SentimentResult:
    """Classify polarity and coarse intent for a free-text message."""
    tokens = tokenize(text)
    lower = text.lower()

    pos = sorted({t for t in tokens if t in POSITIVE_WORDS})
    neg = sorted({t for t in tokens if t in NEGATIVE_WORDS})

    raw = len(pos) - len(neg)
    denom = max(1, len(pos) + len(neg))
    score = max(-1.0, min(1.0, raw / denom))

    if pos and neg and abs(len(pos) - len(neg)) <= 1:
        label = SentimentLabel.MIXED
    elif score >= 0.25:
        label = SentimentLabel.POSITIVE
    elif score <= -0.25:
        label = SentimentLabel.NEGATIVE
    else:
        label = SentimentLabel.NEUTRAL

    intent = IntentLabel.OTHER
    if any(p in lower for p in CHURN_PHRASES):
        intent = IntentLabel.CHURN_RISK
    elif any(p in lower for p in BILLING_PHRASES):
        intent = IntentLabel.BILLING
    elif "?" in text or lower.startswith(("who", "what", "when", "where", "why", "how")):
        intent = IntentLabel.QUESTION
    elif label == SentimentLabel.NEGATIVE and (neg or "not" in tokens):
        intent = IntentLabel.COMPLAINT
    elif label == SentimentLabel.POSITIVE and pos:
        intent = IntentLabel.PRAISE
    elif any(p in lower for p in REQUEST_PHRASES):
        intent = IntentLabel.REQUEST

    confidence = min(0.95, 0.4 + 0.1 * denom)
    if intent in {IntentLabel.CHURN_RISK, IntentLabel.BILLING}:
        confidence = min(0.98, confidence + 0.15)

    return SentimentResult(
        label=label,
        score=score,
        positive_hits=pos,
        negative_hits=neg,
        intent=intent,
        confidence=confidence,
    )


def batch_classify(texts: list[str]) -> list[SentimentResult]:
    return [classify_sentiment(t) for t in texts]


def summarize_batch(results: list[SentimentResult]) -> dict:
    """Aggregate counts useful for dashboards."""
    counts = {label.value: 0 for label in SentimentLabel}
    intents = {label.value: 0 for label in IntentLabel}
    for r in results:
        counts[r.label.value] += 1
        intents[r.intent.value] += 1
    avg = sum(r.score for r in results) / len(results) if results else 0.0
    return {
        "count": len(results),
        "average_score": round(avg, 4),
        "sentiment_counts": counts,
        "intent_counts": intents,
        "churn_risk_count": intents[IntentLabel.CHURN_RISK.value],
    }
