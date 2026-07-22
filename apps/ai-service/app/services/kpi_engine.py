"""KPI delta computation from metric time-series maps.

Pure-Python analytics engine for dashboard cards, anomaly surfacing, and
report generation without pandas/numpy dependencies.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum
from typing import Any


class TrendDirection(str, Enum):
    UP = "up"
    DOWN = "down"
    FLAT = "flat"


class DeltaSignificance(str, Enum):
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"
    NEUTRAL = "neutral"


@dataclass(slots=True)
class MetricPoint:
    period: str
    value: float

    def to_dict(self) -> dict[str, Any]:
        return {"period": self.period, "value": round(self.value, 4)}


@dataclass(slots=True)
class KpiDelta:
    metric_key: str
    label: str
    current: float
    previous: float
    absolute_delta: float
    percent_delta: float | None
    trend: TrendDirection
    significance: DeltaSignificance
    unit: str = ""
    formatted_current: str = ""
    formatted_delta: str = ""
    insights: list[str] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        return {
            "metric_key": self.metric_key,
            "label": self.label,
            "current": round(self.current, 4),
            "previous": round(self.previous, 4),
            "absolute_delta": round(self.absolute_delta, 4),
            "percent_delta": round(self.percent_delta, 2) if self.percent_delta is not None else None,
            "trend": self.trend.value,
            "significance": self.significance.value,
            "unit": self.unit,
            "formatted_current": self.formatted_current,
            "formatted_delta": self.formatted_delta,
            "insights": self.insights,
        }


@dataclass(slots=True)
class KpiEngineResult:
    computed_at: str
    deltas: list[KpiDelta] = field(default_factory=list)
    summary: dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> dict[str, Any]:
        return {
            "computed_at": self.computed_at,
            "delta_count": len(self.deltas),
            "deltas": [d.to_dict() for d in self.deltas],
            "summary": self.summary,
        }


METRIC_LABELS: dict[str, str] = {
    "mrr": "Monthly Recurring Revenue",
    "arr": "Annual Recurring Revenue",
    "churn_rate": "Churn Rate",
    "nps": "Net Promoter Score",
    "win_rate": "Win Rate",
    "pipeline_value": "Pipeline Value",
    "active_users": "Active Users",
    "support_tickets": "Support Tickets",
    "avg_deal_size": "Average Deal Size",
    "headcount": "Headcount",
    "course_completion": "Course Completion Rate",
    "project_velocity": "Sprint Velocity",
}

INVERSE_METRICS = {"churn_rate", "support_tickets", "cost_per_acquisition", "time_to_close"}

METRIC_UNITS: dict[str, str] = {
    "mrr": "USD",
    "arr": "USD",
    "pipeline_value": "USD",
    "avg_deal_size": "USD",
    "churn_rate": "%",
    "win_rate": "%",
    "course_completion": "%",
    "nps": "score",
    "active_users": "users",
    "headcount": "people",
    "support_tickets": "tickets",
    "project_velocity": "points",
}


def _trend(current: float, previous: float, metric_key: str) -> TrendDirection:
    diff = current - previous
    if abs(diff) < 1e-9:
        return TrendDirection.FLAT
    positive_is_good = metric_key not in INVERSE_METRICS
    if diff > 0:
        return TrendDirection.UP if positive_is_good else TrendDirection.DOWN
    return TrendDirection.DOWN if positive_is_good else TrendDirection.UP


def _significance(
    percent_delta: float | None,
    metric_key: str,
) -> DeltaSignificance:
    if percent_delta is None:
        return DeltaSignificance.NEUTRAL
    abs_pct = abs(percent_delta)
    if abs_pct >= 25:
        return DeltaSignificance.CRITICAL
    if abs_pct >= 15:
        return DeltaSignificance.HIGH
    if abs_pct >= 5:
        return DeltaSignificance.MEDIUM
    if abs_pct >= 1:
        return DeltaSignificance.LOW
    return DeltaSignificance.NEUTRAL


def _format_value(value: float, unit: str) -> str:
    if unit == "USD":
        if abs(value) >= 1_000_000:
            return f"${value / 1_000_000:.1f}M"
        if abs(value) >= 1_000:
            return f"${value / 1_000:.1f}k"
        return f"${value:,.0f}"
    if unit == "%":
        return f"{value:.1f}%"
    if unit == "score":
        return f"{value:.0f}"
    if abs(value) >= 1_000:
        return f"{value / 1_000:.1f}k"
    return f"{value:,.0f}"


def _format_delta(absolute: float, percent: float | None, unit: str) -> str:
    sign = "+" if absolute >= 0 else ""
    if unit == "USD":
        abs_str = f"{sign}${absolute:,.0f}"
    elif unit == "%":
        abs_str = f"{sign}{absolute:.1f}pp"
    else:
        abs_str = f"{sign}{absolute:,.1f}"
    if percent is not None:
        pct_sign = "+" if percent >= 0 else ""
        return f"{abs_str} ({pct_sign}{percent:.1f}%)"
    return abs_str


def _generate_insights(
    metric_key: str,
    current: float,
    previous: float,
    trend: TrendDirection,
    significance: DeltaSignificance,
) -> list[str]:
    insights: list[str] = []
    label = METRIC_LABELS.get(metric_key, metric_key)
    inverse = metric_key in INVERSE_METRICS

    if significance == DeltaSignificance.NEUTRAL:
        insights.append(f"{label} is stable period-over-period.")
        return insights

    direction_word = "increased" if current > previous else "decreased"
    insights.append(f"{label} {direction_word} from {_format_value(previous, METRIC_UNITS.get(metric_key, ''))} to {_format_value(current, METRIC_UNITS.get(metric_key, ''))}.")

    if significance in {DeltaSignificance.CRITICAL, DeltaSignificance.HIGH}:
        if trend == TrendDirection.UP and not inverse:
            insights.append(f"Strong positive momentum on {metric_key}; consider doubling down on related initiatives.")
        elif trend == TrendDirection.DOWN and not inverse:
            insights.append(f"Significant decline on {metric_key}; investigate root cause within 48 hours.")
        elif trend == TrendDirection.UP and inverse:
            insights.append(f"{label} worsening — escalate to module owner.")
        elif trend == TrendDirection.DOWN and inverse:
            insights.append(f"Improvement on {label}; validate sustainability over next period.")

    if metric_key == "mrr" and current < previous:
        insights.append("Review expansion vs contraction MRR breakdown in billing analytics.")
    if metric_key == "churn_rate" and current > previous:
        insights.append("Run churn post-mortem on accounts closed this period.")
    if metric_key == "win_rate" and current < previous:
        insights.append("Check pipeline stage conversion rates and rep activity levels.")

    return insights


def compute_delta(
    metric_key: str,
    current_map: dict[str, float],
    previous_map: dict[str, float],
    *,
    label: str | None = None,
    unit: str | None = None,
) -> KpiDelta | None:
    """Compute delta for a single metric from current/previous period maps."""
    if metric_key not in current_map or metric_key not in previous_map:
        return None

    current = float(current_map[metric_key])
    previous = float(previous_map[metric_key])
    absolute = current - previous
    percent = (absolute / previous * 100) if previous != 0 else None
    resolved_unit = unit or METRIC_UNITS.get(metric_key, "")
    trend = _trend(current, previous, metric_key)
    significance = _significance(percent, metric_key)

    return KpiDelta(
        metric_key=metric_key,
        label=label or METRIC_LABELS.get(metric_key, metric_key.replace("_", " ").title()),
        current=current,
        previous=previous,
        absolute_delta=absolute,
        percent_delta=percent,
        trend=trend,
        significance=significance,
        unit=resolved_unit,
        formatted_current=_format_value(current, resolved_unit),
        formatted_delta=_format_delta(absolute, percent, resolved_unit),
        insights=_generate_insights(metric_key, current, previous, trend, significance),
    )


def compute_deltas(
    current_map: dict[str, float],
    previous_map: dict[str, float],
    *,
    metric_keys: list[str] | None = None,
    computed_at: str = "",
) -> KpiEngineResult:
    """Compute KPI deltas for all requested metrics."""
    keys = metric_keys or sorted(set(current_map.keys()) & set(previous_map.keys()))
    deltas: list[KpiDelta] = []

    for key in keys:
        delta = compute_delta(key, current_map, previous_map)
        if delta:
            deltas.append(delta)

    deltas.sort(key=lambda d: abs(d.percent_delta or 0), reverse=True)

    improving = sum(
        1
        for d in deltas
        if (d.trend == TrendDirection.UP and d.metric_key not in INVERSE_METRICS)
        or (d.trend == TrendDirection.DOWN and d.metric_key in INVERSE_METRICS)
    )
    declining = sum(
        1
        for d in deltas
        if (d.trend == TrendDirection.DOWN and d.metric_key not in INVERSE_METRICS)
        or (d.trend == TrendDirection.UP and d.metric_key in INVERSE_METRICS)
    )

    summary = {
        "metrics_compared": len(deltas),
        "improving": improving,
        "declining": declining,
        "flat": len(deltas) - improving - declining,
        "critical_changes": [
            d.metric_key for d in deltas if d.significance == DeltaSignificance.CRITICAL
        ],
    }

    return KpiEngineResult(computed_at=computed_at, deltas=deltas, summary=summary)


def rolling_average(series: list[float], window: int = 3) -> list[float]:
    """Simple rolling average for smoothing metric series."""
    if window <= 0 or not series:
        return []
    result: list[float] = []
    for i in range(len(series)):
        start = max(0, i - window + 1)
        chunk = series[start : i + 1]
        result.append(sum(chunk) / len(chunk))
    return result


def period_over_period_maps(
    time_series: dict[str, list[MetricPoint]],
    *,
    current_index: int = -1,
    previous_index: int = -2,
) -> tuple[dict[str, float], dict[str, float]]:
    """Build current/previous metric maps from indexed time series."""
    current: dict[str, float] = {}
    previous: dict[str, float] = {}
    for key, points in time_series.items():
        if len(points) < 2:
            continue
        try:
            current[key] = points[current_index].value
            previous[key] = points[previous_index].value
        except IndexError:
            continue
    return current, previous


def evaluate_targets(
    current_map: dict[str, float],
    targets: dict[str, float],
) -> list[dict[str, Any]]:
    """Compare current values against defined targets."""
    results: list[dict[str, Any]] = []
    for key, target in targets.items():
        if key not in current_map:
            continue
        current = current_map[key]
        gap = current - target
        pct_of_target = (current / target * 100) if target else None
        inverse = key in INVERSE_METRICS
        on_track = (current >= target) if not inverse else (current <= target)
        results.append(
            {
                "metric_key": key,
                "label": METRIC_LABELS.get(key, key),
                "current": round(current, 4),
                "target": round(target, 4),
                "gap": round(gap, 4),
                "pct_of_target": round(pct_of_target, 2) if pct_of_target is not None else None,
                "on_track": on_track,
            }
        )
    return sorted(results, key=lambda r: abs(r["gap"]), reverse=True)
