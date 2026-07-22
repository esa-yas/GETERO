"""Document type classification for knowledge-base ingestion.

Classifies uploaded text into coarse business document categories so RAG
ingestion can choose chunking strategy and metadata tags.
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from enum import Enum


class DocumentCategory(str, Enum):
    POLICY = "policy"
    CONTRACT = "contract"
    RUNBOOK = "runbook"
    REPORT = "report"
    PLAYBOOK = "playbook"
    FAQ = "faq"
    MEETING_NOTES = "meeting_notes"
    PRODUCT_SPEC = "product_spec"
    TRAINING = "training"
    UNKNOWN = "unknown"


CATEGORY_SIGNALS: dict[DocumentCategory, tuple[str, ...]] = {
    DocumentCategory.POLICY: (
        "policy",
        "compliance",
        "must not",
        "shall",
        "prohibited",
        "acceptable use",
        "data retention",
    ),
    DocumentCategory.CONTRACT: (
        "agreement",
        "hereinafter",
        "party",
        "term of",
        "indemnif",
        "governing law",
        "msa",
        "statement of work",
        "sow",
    ),
    DocumentCategory.RUNBOOK: (
        "runbook",
        "incident",
        "severity",
        "rollback",
        "on-call",
        "page the",
        "mitigation",
        "postmortem",
    ),
    DocumentCategory.REPORT: (
        "executive summary",
        "quarterly",
        "kpi",
        "findings",
        "recommendation",
        "year over year",
        "metrics",
    ),
    DocumentCategory.PLAYBOOK: (
        "playbook",
        "qualification",
        "discovery call",
        "objection",
        "battle card",
        "sales process",
    ),
    DocumentCategory.FAQ: (
        "frequently asked",
        "faq",
        "how do i",
        "q:",
        "a:",
        "common questions",
    ),
    DocumentCategory.MEETING_NOTES: (
        "attendees",
        "action items",
        "minutes",
        "agenda",
        "next steps",
        "meeting notes",
    ),
    DocumentCategory.PRODUCT_SPEC: (
        "requirements",
        "acceptance criteria",
        "user story",
        "non-functional",
        "api endpoint",
        "schema",
        "prd",
    ),
    DocumentCategory.TRAINING: (
        "learning objectives",
        "module",
        "quiz",
        "lesson",
        "curriculum",
        "certification",
        "training",
    ),
}


@dataclass(slots=True)
class DocumentClassification:
    category: DocumentCategory
    confidence: float
    scores: dict[str, float]
    matched_signals: list[str]

    def to_dict(self) -> dict:
        return {
            "category": self.category.value,
            "confidence": round(self.confidence, 4),
            "scores": {k: round(v, 4) for k, v in self.scores.items()},
            "matched_signals": self.matched_signals,
        }


def classify_document(text: str, *, title: str | None = None) -> DocumentClassification:
    """Score the text against category signal lexicons and pick the winner."""
    blob = f"{title or ''}\n{text}".lower()
    scores: dict[str, float] = {}
    matched: dict[str, list[str]] = {}

    for category, signals in CATEGORY_SIGNALS.items():
        hits: list[str] = []
        for signal in signals:
            if signal in blob:
                hits.append(signal)
        score = float(len(hits))
        # Light boost for title matches
        if title:
            title_l = title.lower()
            score += sum(0.5 for s in signals if s in title_l)
        scores[category.value] = score
        matched[category.value] = hits

    best_name = max(scores, key=scores.get) if scores else DocumentCategory.UNKNOWN.value
    best_score = scores.get(best_name, 0.0)
    if best_score <= 0:
        return DocumentClassification(
            category=DocumentCategory.UNKNOWN,
            confidence=0.2,
            scores=scores,
            matched_signals=[],
        )

    total = sum(scores.values()) or 1.0
    confidence = min(0.97, 0.35 + (best_score / total) * 0.6 + min(best_score, 5) * 0.04)
    return DocumentClassification(
        category=DocumentCategory(best_name),
        confidence=confidence,
        scores=scores,
        matched_signals=matched.get(best_name, []),
    )


def suggest_chunk_size(category: DocumentCategory) -> int:
    """Recommended chunk size (characters) for RAG ingestion by category."""
    mapping = {
        DocumentCategory.POLICY: 1200,
        DocumentCategory.CONTRACT: 1000,
        DocumentCategory.RUNBOOK: 900,
        DocumentCategory.REPORT: 1400,
        DocumentCategory.PLAYBOOK: 1100,
        DocumentCategory.FAQ: 600,
        DocumentCategory.MEETING_NOTES: 800,
        DocumentCategory.PRODUCT_SPEC: 1200,
        DocumentCategory.TRAINING: 1000,
        DocumentCategory.UNKNOWN: 1000,
    }
    return mapping[category]


_HEADING_RE = re.compile(r"(?m)^(#{1,3}\s+.+|[A-Z][A-Za-z0-9 /&-]{4,60})$")


def split_into_sections(text: str) -> list[tuple[str, str]]:
    """Split markdown-ish text into (heading, body) sections."""
    lines = text.splitlines()
    sections: list[tuple[str, list[str]]] = []
    current_heading = "Introduction"
    current_body: list[str] = []

    for line in lines:
        if _HEADING_RE.match(line.strip()) and len(line.strip()) < 80:
            if current_body:
                sections.append((current_heading, current_body))
            current_heading = line.strip().lstrip("#").strip()
            current_body = []
        else:
            current_body.append(line)

    if current_body:
        sections.append((current_heading, current_body))

    return [(h, "\n".join(b).strip()) for h, b in sections if "".join(b).strip()]
