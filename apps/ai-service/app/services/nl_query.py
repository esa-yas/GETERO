"""Natural-language to structured analytics query helpers.

Maps free-text business questions onto a constrained query IR that the
company_data service and analytics agent can execute. Not a full SQL generator —
intentionally safe and tenant-scoped.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from enum import Enum


class MetricKind(str, Enum):
    REVENUE = "revenue"
    PIPELINE = "pipeline"
    WIN_RATE = "win_rate"
    CHURN = "churn"
    HEADCOUNT = "headcount"
    ATTENDANCE = "attendance"
    PROJECT_PROGRESS = "project_progress"
    COURSE_COMPLETION = "course_completion"
    NPS = "nps"
    TICKETS = "tickets"
    UNKNOWN = "unknown"


class TimeRange(str, Enum):
    LAST_7_DAYS = "last_7_days"
    LAST_30_DAYS = "last_30_days"
    LAST_90_DAYS = "last_90_days"
    LAST_12_MONTHS = "last_12_months"
    THIS_QUARTER = "this_quarter"
    THIS_YEAR = "this_year"
    CUSTOM = "custom"


METRIC_ALIASES: dict[MetricKind, tuple[str, ...]] = {
    MetricKind.REVENUE: ("revenue", "sales", "mrr", "arr", "bookings"),
    MetricKind.PIPELINE: ("pipeline", "opportunities", "open deals"),
    MetricKind.WIN_RATE: ("win rate", "winrate", "close rate"),
    MetricKind.CHURN: ("churn", "attrition", "cancellations"),
    MetricKind.HEADCOUNT: ("headcount", "employees", "fte", "workforce"),
    MetricKind.ATTENDANCE: ("attendance", "absenteeism"),
    MetricKind.PROJECT_PROGRESS: ("project progress", "delivery", "sprint"),
    MetricKind.COURSE_COMPLETION: ("course completion", "learning", "training completion"),
    MetricKind.NPS: ("nps", "net promoter"),
    MetricKind.TICKETS: ("tickets", "support volume", "cases"),
}

TIME_ALIASES: dict[TimeRange, tuple[str, ...]] = {
    TimeRange.LAST_7_DAYS: ("last week", "past week", "last 7 days", "past 7 days"),
    TimeRange.LAST_30_DAYS: ("last month", "past month", "last 30 days", "past 30 days"),
    TimeRange.LAST_90_DAYS: ("last quarter", "past quarter", "last 90 days", "past 90 days"),
    TimeRange.LAST_12_MONTHS: ("last year", "past year", "last 12 months", "trailing twelve"),
    TimeRange.THIS_QUARTER: ("this quarter", "current quarter"),
    TimeRange.THIS_YEAR: ("this year", "ytd", "year to date"),
}

COMPARE_PATTERNS = (
    re.compile(r"(?i)\bwhy\b.+\b(decreas|drop|fell|down|declin)"),
    re.compile(r"(?i)\bwhy\b.+\b(increas|grew|up|rose|improv)"),
    re.compile(r"(?i)\bcompare\b|\bvs\.?\b|\bversus\b"),
)


@dataclass(slots=True)
class AnalyticsQueryIR:
    """Intermediate representation of a parsed analytics question."""

    raw: str
    metrics: list[MetricKind] = field(default_factory=list)
    modules: list[str] = field(default_factory=list)
    time_range: TimeRange = TimeRange.LAST_90_DAYS
    compare: bool = False
    group_by: str | None = None
    filters: dict[str, str] = field(default_factory=dict)
    confidence: float = 0.0

    def to_dict(self) -> dict:
        return {
            "raw": self.raw,
            "metrics": [m.value for m in self.metrics],
            "modules": self.modules,
            "time_range": self.time_range.value,
            "compare": self.compare,
            "group_by": self.group_by,
            "filters": self.filters,
            "confidence": round(self.confidence, 4),
        }


def _module_for(metric: MetricKind) -> str:
    mapping = {
        MetricKind.REVENUE: "crm",
        MetricKind.PIPELINE: "crm",
        MetricKind.WIN_RATE: "crm",
        MetricKind.CHURN: "crm",
        MetricKind.HEADCOUNT: "hrm",
        MetricKind.ATTENDANCE: "hrm",
        MetricKind.PROJECT_PROGRESS: "projects",
        MetricKind.COURSE_COMPLETION: "lms",
        MetricKind.NPS: "analytics",
        MetricKind.TICKETS: "analytics",
        MetricKind.UNKNOWN: "analytics",
    }
    return mapping[metric]


def parse_analytics_question(question: str) -> AnalyticsQueryIR:
    """Parse a natural-language analytics question into a structured IR."""
    lower = question.lower().strip()
    metrics: list[MetricKind] = []
    for kind, aliases in METRIC_ALIASES.items():
        if any(alias in lower for alias in aliases):
            metrics.append(kind)

    if not metrics:
        metrics = [MetricKind.UNKNOWN]

    time_range = TimeRange.LAST_90_DAYS
    for tr, aliases in TIME_ALIASES.items():
        if any(alias in lower for alias in aliases):
            time_range = tr
            break

    compare = any(p.search(question) for p in COMPARE_PATTERNS)

    group_by = None
    for candidate in ("by region", "by team", "by product", "by department", "by owner"):
        if candidate in lower:
            group_by = candidate.replace("by ", "")
            break

    filters: dict[str, str] = {}
    region = re.search(r"(?i)\bin\s+(emea|amer|apac|north america|europe)\b", question)
    if region:
        filters["region"] = region.group(1).upper()

    modules = sorted({_module_for(m) for m in metrics})
    confidence = 0.45 + 0.15 * len([m for m in metrics if m != MetricKind.UNKNOWN])
    if time_range != TimeRange.LAST_90_DAYS:
        confidence += 0.1
    if compare:
        confidence += 0.05
    confidence = min(0.95, confidence)

    return AnalyticsQueryIR(
        raw=question,
        metrics=metrics,
        modules=modules,
        time_range=time_range,
        compare=compare,
        group_by=group_by,
        filters=filters,
        confidence=confidence,
    )
