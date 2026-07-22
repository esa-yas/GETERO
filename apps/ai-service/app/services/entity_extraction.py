"""Regex-based named entity extraction for CRM notes, emails, and documents.

Pure-Python NER without ML dependencies. Extracts companies, emails, dates,
monetary amounts, and phone numbers with span offsets for highlighting.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum
from typing import Any


class EntityType(str, Enum):
    COMPANY = "company"
    EMAIL = "email"
    DATE = "date"
    MONEY = "money"
    PHONE = "phone"
    PERSON = "person"
    URL = "url"


@dataclass(slots=True)
class ExtractedEntity:
    """A single entity span extracted from source text."""

    type: EntityType
    text: str
    start: int
    end: int
    normalized: str | None = None
    confidence: float = 1.0
    metadata: dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> dict[str, Any]:
        return {
            "type": self.type.value,
            "text": self.text,
            "start": self.start,
            "end": self.end,
            "normalized": self.normalized,
            "confidence": round(self.confidence, 3),
            "metadata": self.metadata,
        }


@dataclass(slots=True)
class ExtractionResult:
    """Aggregated extraction output for a document or note."""

    text_length: int
    entities: list[ExtractedEntity] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        return {
            "text_length": self.text_length,
            "entity_count": len(self.entities),
            "entities": [e.to_dict() for e in self.entities],
            "by_type": self.count_by_type(),
        }

    def count_by_type(self) -> dict[str, int]:
        counts: dict[str, int] = {}
        for e in self.entities:
            key = e.type.value
            counts[key] = counts.get(key, 0) + 1
        return counts

    def filter_type(self, entity_type: EntityType) -> list[ExtractedEntity]:
        return [e for e in self.entities if e.type == entity_type]


# --- Pattern definitions ---

EMAIL_PATTERN = re.compile(
    r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b",
)

PHONE_PATTERN = re.compile(
    r"(?<!\d)"
    r"(?:"
    r"\+?1?[-.\s]?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}"
    r"|"
    r"\+[0-9]{1,3}[-.\s]?[0-9]{2,4}[-.\s]?[0-9]{3,4}[-.\s]?[0-9]{3,4}"
    r")"
    r"(?!\d)",
)

MONEY_PATTERN = re.compile(
    r"(?:"
    r"(?:USD|EUR|GBP|\$|€|£)\s?"
    r"(?:\d{1,3}(?:,\d{3})*(?:\.\d{2})?|\d+(?:\.\d{2})?)"
    r"(?:\s?(?:million|billion|M|B|k|K))?"
    r"|"
    r"\d{1,3}(?:,\d{3})*(?:\.\d{2})?\s?(?:USD|EUR|GBP|dollars?|USD)"
    r")",
    re.IGNORECASE,
)

DATE_PATTERNS: list[tuple[re.Pattern[str], str]] = [
    (
        re.compile(
            r"\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|"
            r"Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)"
            r"\s+\d{1,2},?\s+\d{4}\b",
            re.IGNORECASE,
        ),
        "%B %d, %Y",
    ),
    (
        re.compile(r"\b\d{4}-\d{2}-\d{2}\b"),
        "%Y-%m-%d",
    ),
    (
        re.compile(r"\b\d{1,2}/\d{1,2}/\d{2,4}\b"),
        "%m/%d/%Y",
    ),
    (
        re.compile(r"\b\d{1,2}\.\d{1,2}\.\d{4}\b"),
        "%d.%m.%Y",
    ),
]

COMPANY_SUFFIXES = (
    r"(?:Inc\.?|LLC|Ltd\.?|Corp\.?|Corporation|Co\.?|GmbH|PLC|LP|LLP|SA|AG|BV|NV|Pty\.?)"
)
COMPANY_PATTERN = re.compile(
    rf"\b[A-Z][A-Za-z0-9&''\-]{{1,40}}(?:\s+[A-Z][A-Za-z0-9&''\-]{{1,30}}){{0,3}}\s+{COMPANY_SUFFIXES}\b",
)

PERSON_PATTERN = re.compile(
    r"\b(?:Mr\.|Ms\.|Mrs\.|Dr\.)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?\b"
    r"|\b[A-Z][a-z]+\s+[A-Z][a-z]+\b",
)

URL_PATTERN = re.compile(
    r"https?://[^\s<>\"']+|www\.[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(?:/[^\s<>\"']*)?",
    re.IGNORECASE,
)

CURRENCY_SYMBOLS = {"$": "USD", "€": "EUR", "£": "GBP"}


def _normalize_phone(raw: str) -> str:
    digits = re.sub(r"\D", "", raw)
    if len(digits) == 10:
        return f"+1{digits}"
    if len(digits) == 11 and digits.startswith("1"):
        return f"+{digits}"
    if raw.strip().startswith("+"):
        return f"+{digits}"
    return digits


def _parse_money(raw: str) -> tuple[float | None, str | None]:
    text = raw.strip()
    currency = "USD"
    for sym, code in CURRENCY_SYMBOLS.items():
        if sym in text:
            currency = code
            break
    if re.search(r"\bEUR\b", text, re.I):
        currency = "EUR"
    elif re.search(r"\bGBP\b", text, re.I):
        currency = "GBP"

    multiplier = 1.0
    lower = text.lower()
    if re.search(r"\b(?:million|m)\b", lower):
        multiplier = 1_000_000
    elif re.search(r"\b(?:billion|b)\b", lower):
        multiplier = 1_000_000_000
    elif re.search(r"\bk\b", lower):
        multiplier = 1_000

    num_match = re.search(r"[\d,]+(?:\.\d+)?", text)
    if not num_match:
        return None, currency
    amount = float(num_match.group().replace(",", "")) * multiplier
    return amount, currency


def _parse_date(raw: str, fmt: str) -> str | None:
    cleaned = raw.replace(",", "")
    for attempt_fmt in (fmt, fmt.replace(" %Y", ", %Y")):
        try:
            dt = datetime.strptime(cleaned.strip(), attempt_fmt)
            return dt.date().isoformat()
        except ValueError:
            continue
    return None


def _overlap(a: ExtractedEntity, b: ExtractedEntity) -> bool:
    return a.start < b.end and b.start < a.end


def _dedupe_entities(entities: list[ExtractedEntity]) -> list[ExtractedEntity]:
    """Remove overlapping spans, keeping higher confidence / longer matches."""
    if not entities:
        return []
    sorted_entities = sorted(
        entities,
        key=lambda e: (-e.confidence, -(e.end - e.start), e.start),
    )
    kept: list[ExtractedEntity] = []
    for candidate in sorted_entities:
        if any(_overlap(candidate, k) for k in kept):
            continue
        kept.append(candidate)
    return sorted(kept, key=lambda e: e.start)


def extract_entities(
    text: str,
    *,
    types: set[EntityType] | None = None,
    include_persons: bool = False,
    min_confidence: float = 0.0,
) -> ExtractionResult:
    """Extract named entities from free-form text."""
    if not text:
        return ExtractionResult(text_length=0)

    enabled = types or {
        EntityType.EMAIL,
        EntityType.PHONE,
        EntityType.MONEY,
        EntityType.DATE,
        EntityType.COMPANY,
        EntityType.URL,
    }
    if include_persons:
        enabled.add(EntityType.PERSON)

    entities: list[ExtractedEntity] = []

    if EntityType.EMAIL in enabled:
        for m in EMAIL_PATTERN.finditer(text):
            entities.append(
                ExtractedEntity(
                    type=EntityType.EMAIL,
                    text=m.group(),
                    start=m.start(),
                    end=m.end(),
                    normalized=m.group().lower(),
                    confidence=0.98,
                )
            )

    if EntityType.PHONE in enabled:
        for m in PHONE_PATTERN.finditer(text):
            raw = m.group()
            entities.append(
                ExtractedEntity(
                    type=EntityType.PHONE,
                    text=raw,
                    start=m.start(),
                    end=m.end(),
                    normalized=_normalize_phone(raw),
                    confidence=0.85,
                )
            )

    if EntityType.MONEY in enabled:
        for m in MONEY_PATTERN.finditer(text):
            amount, currency = _parse_money(m.group())
            entities.append(
                ExtractedEntity(
                    type=EntityType.MONEY,
                    text=m.group(),
                    start=m.start(),
                    end=m.end(),
                    normalized=f"{amount:.2f} {currency}" if amount is not None else None,
                    confidence=0.9,
                    metadata={"amount": amount, "currency": currency},
                )
            )

    if EntityType.DATE in enabled:
        for pattern, fmt in DATE_PATTERNS:
            for m in pattern.finditer(text):
                normalized = _parse_date(m.group(), fmt)
                entities.append(
                    ExtractedEntity(
                        type=EntityType.DATE,
                        text=m.group(),
                        start=m.start(),
                        end=m.end(),
                        normalized=normalized,
                        confidence=0.88 if normalized else 0.6,
                        metadata={"format": fmt},
                    )
                )

    if EntityType.COMPANY in enabled:
        for m in COMPANY_PATTERN.finditer(text):
            name = m.group().strip()
            entities.append(
                ExtractedEntity(
                    type=EntityType.COMPANY,
                    text=name,
                    start=m.start(),
                    end=m.end(),
                    normalized=name,
                    confidence=0.75,
                )
            )

    if EntityType.URL in enabled:
        for m in URL_PATTERN.finditer(text):
            url = m.group()
            if not url.startswith("http"):
                url = f"https://{url}"
            entities.append(
                ExtractedEntity(
                    type=EntityType.URL,
                    text=m.group(),
                    start=m.start(),
                    end=m.end(),
                    normalized=url.lower(),
                    confidence=0.95,
                )
            )

    if EntityType.PERSON in enabled and include_persons:
        for m in PERSON_PATTERN.finditer(text):
            # Skip if looks like company fragment
            if COMPANY_PATTERN.search(m.group()):
                continue
            entities.append(
                ExtractedEntity(
                    type=EntityType.PERSON,
                    text=m.group(),
                    start=m.start(),
                    end=m.end(),
                    normalized=m.group().title(),
                    confidence=0.55,
                )
            )

    filtered = [e for e in _dedupe_entities(entities) if e.confidence >= min_confidence]
    return ExtractionResult(text_length=len(text), entities=filtered)


def extract_batch(texts: list[str], **kwargs: Any) -> list[ExtractionResult]:
    """Extract entities from multiple documents."""
    return [extract_entities(t, **kwargs) for t in texts]


def summarize_extractions(results: list[ExtractionResult]) -> dict[str, Any]:
    """Aggregate stats across a batch of extraction results."""
    total_entities = 0
    by_type: dict[str, int] = {}
    unique_emails: set[str] = set()
    unique_companies: set[str] = set()

    for result in results:
        total_entities += len(result.entities)
        for entity in result.entities:
            by_type[entity.type.value] = by_type.get(entity.type.value, 0) + 1
            if entity.type == EntityType.EMAIL and entity.normalized:
                unique_emails.add(entity.normalized)
            if entity.type == EntityType.COMPANY and entity.normalized:
                unique_companies.add(entity.normalized)

    return {
        "document_count": len(results),
        "total_entities": total_entities,
        "by_type": by_type,
        "unique_emails": sorted(unique_emails),
        "unique_companies": sorted(unique_companies),
    }
