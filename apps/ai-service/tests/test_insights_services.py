"""Unit tests for pure-Python analytics services."""

from __future__ import annotations

import pytest

from app.services.anomaly import iqr_detect, percent_change_detect, zscore_detect
from app.services.churn import RiskBand, score_churn
from app.services.document_classifier import DocumentCategory, classify_document
from app.services.forecasting import linear_regression_forecast, moving_average, summarize_series
from app.services.meeting_summary import summarize_transcript
from app.services.nl_query import MetricKind, TimeRange, parse_analytics_question
from app.services.sentiment import IntentLabel, SentimentLabel, classify_sentiment


def test_moving_average_basic() -> None:
    result = moving_average([1, 2, 3, 4, 5], window=3)
    assert result == pytest.approx([2.0, 3.0, 4.0])


def test_linear_forecast_upward() -> None:
    series = [1.0, 2.0, 3.0, 4.0, 5.0]
    forecast = linear_regression_forecast(series, horizon=2)
    assert forecast[0] == pytest.approx(6.0)
    assert forecast[1] == pytest.approx(7.0)


def test_summarize_series() -> None:
    summary = summarize_series([10, 20, 30])
    assert summary["count"] == 3
    assert summary["mean"] == pytest.approx(20.0)


def test_zscore_flags_outlier() -> None:
    series = [10.0] * 20 + [100.0]
    report = zscore_detect(series, threshold=3.0)
    assert report.count >= 1
    assert report.anomalies[-1].index == 20


def test_iqr_detect() -> None:
    series = list(range(1, 21)) + [1000]
    report = iqr_detect(series)
    assert any(a.value == 1000 for a in report.anomalies)


def test_percent_change_detect() -> None:
    report = percent_change_detect([100, 100, 160], threshold_pct=25)
    assert report.count == 1
    assert report.anomalies[0].index == 2


def test_churn_critical_signals() -> None:
    result = score_churn(
        days_since_login=45,
        open_critical_tickets=2,
        unpaid_invoices=3,
        days_past_due=30,
        health_score=40,
        nps=-10,
    )
    assert result.score >= 60
    assert result.band in {RiskBand.HIGH, RiskBand.CRITICAL}
    assert result.recommendations


def test_churn_low_risk() -> None:
    result = score_churn(days_since_login=1, health_score=90, nps=70, seat_utilization=0.8)
    assert result.band == RiskBand.LOW


def test_sentiment_positive() -> None:
    result = classify_sentiment("Thanks! This is amazing and very helpful.")
    assert result.label == SentimentLabel.POSITIVE
    assert result.score > 0


def test_sentiment_churn_intent() -> None:
    result = classify_sentiment("We are canceling our subscription and looking at alternatives.")
    assert result.intent == IntentLabel.CHURN_RISK


def test_meeting_summary_extracts_actions() -> None:
    transcript = """
    Attendees: Priya Shah, Marcus Li
    Priya Shah: We decided to launch billing metering next week.
    Marcus Li: Action item: ship the HPA configs by Friday.
    Priya Shah: Follow-up - schedule the QBR with Harbor Logistics.
    """
    summary = summarize_transcript(transcript, title="Ops sync")
    assert "Priya Shah" in summary.attendees
    assert summary.action_items
    assert summary.decisions


def test_classify_contract() -> None:
    text = "This Master Service Agreement between the parties sets governing law and indemnification."
    result = classify_document(text, title="MSA")
    assert result.category == DocumentCategory.CONTRACT
    assert result.confidence > 0.4


def test_parse_revenue_question() -> None:
    ir = parse_analytics_question("Why did sales decrease last month?")
    assert MetricKind.REVENUE in ir.metrics
    assert ir.time_range == TimeRange.LAST_30_DAYS
    assert ir.compare is True
    assert "crm" in ir.modules


@pytest.mark.asyncio
async def test_churn_agent_with_narrative() -> None:
    from app.agents.churn_agent import ChurnAgent

    agent = ChurnAgent()
    result = await agent.run(
        account_id="acct_99",
        days_since_login=40,
        open_critical_tickets=1,
        unpaid_invoices=2,
        include_narrative=True,
    )
    assert result.score.score >= 30
    assert result.narrative
    assert result.mocked is True


@pytest.mark.asyncio
async def test_sentiment_agent_escalations() -> None:
    from app.agents.sentiment_agent import QueueItem, SentimentAgent

    agent = SentimentAgent()
    report = await agent.run(
        [
            QueueItem(id="t1", text="Thanks, great support!"),
            QueueItem(id="t2", text="We are canceling our subscription immediately."),
        ]
    )
    assert report.summary["count"] == 2
    assert len(report.escalations) >= 1
    assert report.escalations[0].item.id == "t2"
