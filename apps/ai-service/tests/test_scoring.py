"""Unit tests for lead and opportunity scoring."""

from __future__ import annotations

import pytest

from app.services.scoring import EntityKind, ScoreTier, score_batch, score_lead, score_opportunity


def test_hot_lead_demo_and_seniority() -> None:
    result = score_lead(
        entity_id="lead_1",
        demo_requested=True,
        title_seniority="vp",
        website_visits_30d=12,
        industry_fit=0.85,
        email_verified=True,
    )
    assert result.kind == EntityKind.LEAD
    assert result.score >= 60
    assert result.tier in {ScoreTier.HOT, ScoreTier.PRIORITY}
    assert result.next_actions


def test_cold_stale_lead() -> None:
    result = score_lead(
        entity_id="lead_2",
        days_since_created=90,
        industry_fit=0.2,
    )
    assert result.tier == ScoreTier.COLD
    assert any(f.name == "stale_lead" for f in result.factors)


def test_priority_opportunity() -> None:
    result = score_opportunity(
        entity_id="opp_1",
        amount=150_000,
        stage="negotiation",
        champion_identified=True,
        economic_buyer_engaged=True,
        next_step_scheduled=True,
        meetings_last_30d=4,
        close_date_days=10,
        product_fit_score=0.9,
    )
    assert result.kind == EntityKind.OPPORTUNITY
    assert result.score >= 60
    assert result.to_dict()["entity_id"] == "opp_1"


def test_stalled_opportunity_penalty() -> None:
    result = score_opportunity(
        entity_id="opp_2",
        stage="proposal",
        days_in_stage=60,
        meetings_last_30d=0,
        competitor_mentioned=True,
    )
    penalty_names = {f.name for f in result.factors if f.contribution < 0}
    assert "stage_stagnation" in penalty_names or "meeting_gap" in penalty_names


def test_score_batch_sorts_descending() -> None:
    batch = score_batch(
        [
            {"kind": "lead", "entity_id": "a", "demo_requested": False},
            {"kind": "lead", "entity_id": "b", "demo_requested": True, "budget_declared": True},
            {
                "kind": "opportunity",
                "entity_id": "c",
                "stage": "negotiation",
                "amount": 80_000,
                "champion_identified": True,
            },
        ]
    )
    assert batch[0].score >= batch[-1].score
    assert len(batch) == 3
