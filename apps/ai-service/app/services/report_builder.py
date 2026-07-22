"""Assemble executive report sections from structured metrics dictionaries."""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import UTC, datetime
from typing import Any, Iterable


@dataclass(slots=True)
class ReportSection:
    key: str
    title: str
    bullets: list[str]
    metrics: dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> dict[str, Any]:
        return {
            "key": self.key,
            "title": self.title,
            "bullets": self.bullets,
            "metrics": self.metrics,
        }


@dataclass(slots=True)
class ExecutiveReport:
    title: str
    audience: str
    generated_at: datetime
    sections: list[ReportSection]
    source: str

    def to_dict(self) -> dict[str, Any]:
        return {
            "title": self.title,
            "audience": self.audience,
            "generated_at": self.generated_at.isoformat(),
            "source": self.source,
            "sections": [s.to_dict() for s in self.sections],
        }


def _delta_pct(current: float, previous: float) -> float | None:
    if previous == 0:
        return None
    return round(((current - previous) / previous) * 100, 1)


def _metric_block(module: str, data: dict[str, Any]) -> list[str]:
    bullets: list[str] = []
    for key, value in data.items():
        if key.startswith("_") or not isinstance(value, dict):
            continue
        if "current" in value and "previous" in value:
            cur = float(value["current"])
            prev = float(value["previous"])
            delta = value.get("delta_pct")
            if delta is None:
                delta = _delta_pct(cur, prev)
            direction = "up" if (delta or 0) >= 0 else "down"
            bullets.append(
                f"{module}.{key}: {cur:,.0f} ({direction} {abs(delta or 0):.1f}% vs prior period)"
            )
        elif isinstance(value, (int, float)):
            bullets.append(f"{module}.{key}: {value:,.0f}")
    return bullets


def build_overview_section(metrics: dict[str, Any]) -> ReportSection:
    bullets: list[str] = []
    headline: dict[str, Any] = {}

    for module in ("crm", "hr", "projects", "lms"):
        block = metrics.get(module)
        if isinstance(block, dict):
            bullets.extend(_metric_block(module, block))

    live = metrics.get("live")
    if isinstance(live, dict):
        headline = dict(live)
        parts = [f"{k}: {v:,}" for k, v in live.items() if isinstance(v, (int, float))]
        if parts:
            bullets.insert(0, "Live counts — " + ", ".join(parts))

    if not bullets:
        bullets.append("No module metrics supplied; attach CRM/HR/project/LMS snapshots.")

    return ReportSection(
        key="overview",
        title="Executive Overview",
        bullets=bullets[:12],
        metrics=headline,
    )


def build_highlights_section(metrics: dict[str, Any]) -> ReportSection:
    bullets: list[str] = []
    crm = metrics.get("crm") if isinstance(metrics.get("crm"), dict) else {}

    revenue = crm.get("revenue") if isinstance(crm.get("revenue"), dict) else {}
    deals = crm.get("deals_won") if isinstance(crm.get("deals_won"), dict) else {}
    pipeline = crm.get("pipeline_value")

    if revenue.get("delta_pct") is not None and float(revenue["delta_pct"]) > 0:
        bullets.append(f"Revenue grew {revenue['delta_pct']}% period-over-period.")
    if deals.get("current") is not None:
        bullets.append(f"Closed {deals['current']} deals in the reporting window.")
    if isinstance(pipeline, (int, float)) and pipeline > 0:
        bullets.append(f"Open pipeline value stands at ${pipeline:,.0f}.")

    hr = metrics.get("hr") if isinstance(metrics.get("hr"), dict) else {}
    headcount = hr.get("headcount")
    if isinstance(headcount, dict) and headcount.get("current") is not None:
        bullets.append(f"Headcount: {headcount['current']} employees.")

    projects = metrics.get("projects") if isinstance(metrics.get("projects"), dict) else {}
    on_track = projects.get("on_track_pct")
    if isinstance(on_track, (int, float)):
        bullets.append(f"{on_track:.0f}% of active projects are on track.")

    if not bullets:
        bullets.append("No standout positive signals detected in supplied metrics.")

    return ReportSection(key="highlights", title="Highlights", bullets=bullets[:8])


def build_risks_section(metrics: dict[str, Any]) -> ReportSection:
    bullets: list[str] = []
    crm = metrics.get("crm") if isinstance(metrics.get("crm"), dict) else {}

    revenue = crm.get("revenue") if isinstance(crm.get("revenue"), dict) else {}
    if revenue.get("delta_pct") is not None and float(revenue["delta_pct"]) < -5:
        bullets.append(
            f"Revenue declined {abs(float(revenue['delta_pct'])):.1f}% — investigate pipeline conversion."
        )

    loss_reasons = crm.get("top_loss_reasons")
    if isinstance(loss_reasons, list) and loss_reasons:
        bullets.append(f"Top deal loss drivers: {', '.join(str(r) for r in loss_reasons[:3])}.")

    hr = metrics.get("hr") if isinstance(metrics.get("hr"), dict) else {}
    attrition = hr.get("attrition_pct")
    if isinstance(attrition, (int, float)) and attrition >= 10:
        bullets.append(f"Attrition at {attrition:.1f}% exceeds healthy threshold.")

    churn_accounts = crm.get("at_risk_accounts")
    if isinstance(churn_accounts, int) and churn_accounts > 0:
        bullets.append(f"{churn_accounts} customer accounts flagged at churn risk.")

    if not bullets:
        bullets.append("No material risk signals surfaced from the metrics payload.")

    return ReportSection(key="risks", title="Risks & Watch Items", bullets=bullets[:8])


def build_recommendations_section(metrics: dict[str, Any]) -> ReportSection:
    bullets: list[str] = []
    crm = metrics.get("crm") if isinstance(metrics.get("crm"), dict) else {}
    revenue = crm.get("revenue") if isinstance(crm.get("revenue"), dict) else {}

    if revenue.get("delta_pct") is not None and float(revenue["delta_pct"]) < 0:
        bullets.append("Run a win/loss review on late-stage deals and refresh competitive positioning.")
    if crm.get("pipeline_value"):
        bullets.append("Prioritize top-quartile opportunities with executive sponsorship.")

    hr = metrics.get("hr") if isinstance(metrics.get("hr"), dict) else {}
    open_roles = hr.get("open_roles")
    if isinstance(open_roles, int) and open_roles > 5:
        bullets.append(f"Accelerate hiring for {open_roles} open roles impacting delivery capacity.")

    lms = metrics.get("lms") if isinstance(metrics.get("lms"), dict) else {}
    completion = lms.get("completion_rate_pct")
    if isinstance(completion, (int, float)) and completion < 70:
        bullets.append("Launch targeted LMS nudges for learners below completion targets.")

    if not bullets:
        bullets.append("Maintain current operating rhythm; schedule a deeper dive next period.")

    return ReportSection(key="recommendations", title="Recommendations", bullets=bullets[:6])


_SECTION_BUILDERS = {
    "overview": build_overview_section,
    "highlights": build_highlights_section,
    "risks": build_risks_section,
    "recommendations": build_recommendations_section,
}


def build_executive_report(
    metrics: dict[str, Any],
    *,
    title: str = "Executive Summary",
    audience: str = "leadership",
    sections: Iterable[str] | None = None,
    generated_at: datetime | None = None,
) -> ExecutiveReport:
    """Build a structured executive report from a metrics dictionary."""
    chosen = list(sections) if sections else list(_SECTION_BUILDERS.keys())
    built: list[ReportSection] = []
    for key in chosen:
        builder = _SECTION_BUILDERS.get(key)
        if builder:
            built.append(builder(metrics))

    source = str(metrics.get("_source", "unknown"))
    return ExecutiveReport(
        title=title,
        audience=audience,
        generated_at=generated_at or datetime.now(UTC),
        sections=built,
        source=source,
    )
