"""Meeting transcript summarization heuristics.

Extracts action items, decisions, attendees, and a short abstract from plain
transcript text without requiring an LLM. Used as a deterministic fallback when
the LLM provider is unavailable.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field


ACTION_PATTERNS = (
    re.compile(r"(?i)\b(?:action item|todo|to-do|follow[- ]?up)\b[:\s-]*(.+)"),
    re.compile(r"(?i)\b(?:will|shall)\s+(\w+(?:\s+\w+){0,6})\s+by\s+(.+)"),
    re.compile(r"(?i)^[-*•]\s*(.+)$"),
)

DECISION_PATTERNS = (
    re.compile(r"(?i)\b(?:we (?:decided|agreed)|decision|approved)\b[:\s-]*(.+)"),
    re.compile(r"(?i)\b(?:going with|chose|selected)\b\s+(.+)"),
)

ATTENDEE_PATTERN = re.compile(
    r"(?i)\b(?:attendees?|participants?)\s*[:\-]\s*(.+)"
)

SPEAKER_LINE = re.compile(r"^([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)\s*:\s*(.+)$")


@dataclass(slots=True)
class MeetingSummary:
    title: str
    abstract: str
    attendees: list[str] = field(default_factory=list)
    action_items: list[str] = field(default_factory=list)
    decisions: list[str] = field(default_factory=list)
    topics: list[str] = field(default_factory=list)
    duration_estimate_minutes: int | None = None
    speaker_turns: int = 0

    def to_dict(self) -> dict:
        return {
            "title": self.title,
            "abstract": self.abstract,
            "attendees": self.attendees,
            "action_items": self.action_items,
            "decisions": self.decisions,
            "topics": self.topics,
            "duration_estimate_minutes": self.duration_estimate_minutes,
            "speaker_turns": self.speaker_turns,
        }


def _clean(line: str) -> str:
    return re.sub(r"\s+", " ", line).strip(" -\t")


def _unique(items: list[str], limit: int = 20) -> list[str]:
    seen: set[str] = set()
    out: list[str] = []
    for item in items:
        key = item.lower()
        if key in seen or not item:
            continue
        seen.add(key)
        out.append(item)
        if len(out) >= limit:
            break
    return out


def _extract_topics(text: str) -> list[str]:
    keywords = {
        "revenue": "Revenue",
        "pipeline": "Pipeline",
        "hiring": "Hiring",
        "roadmap": "Roadmap",
        "security": "Security",
        "billing": "Billing",
        "customer": "Customers",
        "launch": "Launch",
        "risk": "Risk",
        "budget": "Budget",
        "training": "Training",
        "infrastructure": "Infrastructure",
    }
    lower = text.lower()
    return [label for key, label in keywords.items() if key in lower]


def summarize_transcript(
    transcript: str,
    *,
    title: str | None = None,
    words_per_minute: int = 140,
) -> MeetingSummary:
    """Produce a structured meeting summary from a raw transcript string."""
    lines = [ln.strip() for ln in transcript.splitlines() if ln.strip()]
    attendees: list[str] = []
    actions: list[str] = []
    decisions: list[str] = []
    speaker_turns = 0
    spoken_bits: list[str] = []

    for line in lines:
        attendee_match = ATTENDEE_PATTERN.search(line)
        if attendee_match:
            names = re.split(r"[,;/]| and ", attendee_match.group(1))
            attendees.extend(_clean(n) for n in names if _clean(n))
            continue

        speaker = SPEAKER_LINE.match(line)
        content = line
        if speaker:
            speaker_turns += 1
            name, content = speaker.group(1), speaker.group(2)
            if name not in attendees:
                attendees.append(name)
            spoken_bits.append(content)
        else:
            spoken_bits.append(content)

        for pattern in ACTION_PATTERNS:
            m = pattern.search(content)
            if m:
                actions.append(_clean(m.group(m.lastindex or 1)))
                break

        for pattern in DECISION_PATTERNS:
            m = pattern.search(content)
            if m:
                decisions.append(_clean(m.group(1)))
                break

    body = " ".join(spoken_bits)
    words = len(re.findall(r"\w+", body))
    duration = max(1, round(words / max(1, words_per_minute))) if words else None

    # Abstract: first 2–3 substantial sentences
    sentences = re.split(r"(?<=[.!?])\s+", body)
    abstract_parts = [s for s in sentences if len(s.split()) >= 6][:3]
    abstract = " ".join(abstract_parts) if abstract_parts else (body[:280] + ("…" if len(body) > 280 else ""))

    derived_title = title or (abstract_parts[0][:80] if abstract_parts else "Meeting summary")
    return MeetingSummary(
        title=_clean(derived_title),
        abstract=_clean(abstract),
        attendees=_unique(attendees),
        action_items=_unique(actions),
        decisions=_unique(decisions),
        topics=_extract_topics(body),
        duration_estimate_minutes=duration,
        speaker_turns=speaker_turns,
    )
