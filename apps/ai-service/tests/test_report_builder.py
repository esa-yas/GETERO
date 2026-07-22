"""Unit tests for executive report section assembly."""

from __future__ import annotations

from app.services.report_builder import (
    build_executive_report,
    build_highlights_section,
    build_risks_section,
)


SAMPLE_METRICS = {
    "_source": "mock",
    "live": {"customers": 120, "leads": 45, "deals_won": 12},
    "crm": {
        "revenue": {"current": 420_000, "previous": 510_000, "delta_pct": -17.6},
        "deals_won": {"current": 38, "previous": 52, "delta_pct": -26.9},
        "pipeline_value": 1_250_000,
        "top_loss_reasons": ["competitor_pricing", "longer_sales_cycle"],
        "at_risk_accounts": 3,
    },
    "hr": {"headcount": {"current": 85}, "attrition_pct": 12.5, "open_roles": 8},
    "projects": {"on_track_pct": 72},
    "lms": {"completion_rate_pct": 58},
}


def test_executive_report_includes_requested_sections() -> None:
    report = build_executive_report(
        SAMPLE_METRICS,
        title="Q3 Review",
        sections=["overview", "highlights", "risks"],
    )
    keys = [s.key for s in report.sections]
    assert keys == ["overview", "highlights", "risks"]
    assert report.title == "Q3 Review"
    assert report.source == "mock"


def test_overview_mentions_live_counts() -> None:
    report = build_executive_report(SAMPLE_METRICS, sections=["overview"])
    overview = report.sections[0]
    assert overview.key == "overview"
    assert any("Live counts" in b for b in overview.bullets)
    assert overview.metrics.get("customers") == 120


def test_risks_surface_revenue_decline() -> None:
    section = build_risks_section(SAMPLE_METRICS)
    assert any("Revenue declined" in b for b in section.bullets)


def test_highlights_include_pipeline() -> None:
    section = build_highlights_section(SAMPLE_METRICS)
    assert any("pipeline" in b.lower() for b in section.bullets)


def test_to_dict_serializes_sections() -> None:
    payload = build_executive_report(SAMPLE_METRICS).to_dict()
    assert payload["source"] == "mock"
    assert len(payload["sections"]) == 4
    assert "generated_at" in payload
