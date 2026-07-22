"""Unit tests for KPI delta computation."""

from __future__ import annotations

from app.services.kpi_engine import (
    DeltaSignificance,
    MetricPoint,
    TrendDirection,
    compute_delta,
    compute_deltas,
    evaluate_targets,
    period_over_period_maps,
    rolling_average,
)


def test_mrr_increase_trend_up() -> None:
    delta = compute_delta(
        "mrr",
        {"mrr": 62_400},
        {"mrr": 59_400},
    )
    assert delta is not None
    assert delta.trend == TrendDirection.UP
    assert delta.absolute_delta == 3_000
    assert delta.percent_delta is not None
    assert delta.significance != DeltaSignificance.NEUTRAL


def test_churn_increase_trend_down() -> None:
    delta = compute_delta(
        "churn_rate",
        {"churn_rate": 4.2},
        {"churn_rate": 3.5},
    )
    assert delta is not None
    assert delta.trend == TrendDirection.DOWN


def test_compute_deltas_summary() -> None:
    result = compute_deltas(
        {"mrr": 100, "nps": 50, "churn_rate": 2.0},
        {"mrr": 90, "nps": 48, "churn_rate": 2.5},
        computed_at="2026-07-22",
    )
    assert len(result.deltas) == 3
    assert result.summary["metrics_compared"] == 3
    assert result.to_dict()["delta_count"] == 3


def test_missing_metric_returns_none() -> None:
    assert compute_delta("mrr", {"arr": 1}, {"arr": 1}) is None


def test_rolling_average() -> None:
    assert rolling_average([10, 20, 30], window=2) == [10.0, 15.0, 25.0]


def test_period_over_period_maps() -> None:
    series = {
        "mrr": [
            MetricPoint("Jun", 58000),
            MetricPoint("Jul", 62400),
        ],
    }
    current, previous = period_over_period_maps(series)
    assert current["mrr"] == 62400
    assert previous["mrr"] == 58000


def test_evaluate_targets() -> None:
    results = evaluate_targets(
        {"mrr": 62000, "churn_rate": 3.0},
        {"mrr": 65000, "churn_rate": 2.5},
    )
    assert len(results) == 2
    mrr = next(r for r in results if r["metric_key"] == "mrr")
    assert mrr["on_track"] is False


def test_formatted_output() -> None:
    delta = compute_delta("mrr", {"mrr": 1_250_000}, {"mrr": 1_000_000})
    assert delta is not None
    assert "$" in delta.formatted_current
    assert delta.insights
