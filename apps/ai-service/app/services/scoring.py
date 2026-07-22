"""Lead and opportunity scoring heuristics for CRM prioritization.

Pure-Python scoring with explainable factors. Used by sales workflows and
the analytics graph before optional LLM narrative enrichment.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum
from typing import Any


class ScoreTier(str, Enum):
    COLD = "cold"
    WARM = "warm"
    HOT = "hot"
    PRIORITY = "priority"


class EntityKind(str, Enum):
    LEAD = "lead"
    OPPORTUNITY = "opportunity"


@dataclass(slots=True)
class ScoreFactor:
    name: str
    weight: float
    contribution: float
    detail: str


@dataclass(slots=True)
class EntityScore:
    """Unified score result for leads and opportunities."""

    entity_id: str
    kind: EntityKind
    score: float
    tier: ScoreTier
    factors: list[ScoreFactor] = field(default_factory=list)
    next_actions: list[str] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        return {
            "entity_id": self.entity_id,
            "kind": self.kind.value,
            "score": round(self.score, 2),
            "tier": self.tier.value,
            "factors": [
                {
                    "name": f.name,
                    "weight": f.weight,
                    "contribution": round(f.contribution, 2),
                    "detail": f.detail,
                }
                for f in self.factors
            ],
            "next_actions": self.next_actions,
        }


def _tier(score: float) -> ScoreTier:
    if score >= 80:
        return ScoreTier.PRIORITY
    if score >= 60:
        return ScoreTier.HOT
    if score >= 35:
        return ScoreTier.WARM
    return ScoreTier.COLD


def score_lead(
    *,
    entity_id: str,
    email_verified: bool = False,
    company_size: int | None = None,
    industry_fit: float | None = None,
    website_visits_30d: int = 0,
    content_downloads: int = 0,
    demo_requested: bool = False,
    replied_to_outreach: bool = False,
    days_since_created: int = 0,
    budget_declared: bool = False,
    title_seniority: str | None = None,
) -> EntityScore:
    """Score an inbound or outbound lead for sales prioritization."""
    factors: list[ScoreFactor] = []
    total = 0.0

    if demo_requested:
        c = 25.0
        factors.append(ScoreFactor("demo_requested", 0.25, c, "Requested a product demo"))
        total += c
    if budget_declared:
        c = 15.0
        factors.append(ScoreFactor("budget_declared", 0.15, c, "Budget or timeline declared"))
        total += c
    if replied_to_outreach:
        c = 12.0
        factors.append(ScoreFactor("outreach_reply", 0.12, c, "Replied to sales outreach"))
        total += c

    if website_visits_30d >= 10:
        c = min(18.0, website_visits_30d * 1.2)
        factors.append(
            ScoreFactor(
                "web_engagement",
                0.15,
                c,
                f"{website_visits_30d} site visits in 30 days",
            )
        )
        total += c
    elif website_visits_30d >= 3:
        c = 8.0
        factors.append(
            ScoreFactor("web_engagement", 0.15, c, f"{website_visits_30d} site visits in 30 days")
        )
        total += c

    if content_downloads >= 2:
        c = min(15.0, content_downloads * 5.0)
        factors.append(
            ScoreFactor(
                "content_engagement",
                0.12,
                c,
                f"{content_downloads} content downloads",
            )
        )
        total += c

    if industry_fit is not None:
        if industry_fit >= 0.7:
            c = industry_fit * 15
            factors.append(
                ScoreFactor(
                    "industry_fit",
                    0.12,
                    c,
                    f"Strong ICP fit ({industry_fit:.0%})",
                )
            )
            total += c
        elif industry_fit < 0.3:
            c = (0.3 - industry_fit) * 10
            factors.append(
                ScoreFactor(
                    "industry_mismatch",
                    0.08,
                    -c,
                    f"Weak ICP fit ({industry_fit:.0%})",
                )
            )
            total -= c

    if company_size is not None:
        if company_size >= 200:
            c = 10.0
            factors.append(
                ScoreFactor("company_size", 0.1, c, f"Enterprise size ({company_size} employees)")
            )
            total += c
        elif company_size >= 50:
            c = 6.0
            factors.append(
                ScoreFactor("company_size", 0.1, c, f"Mid-market ({company_size} employees)")
            )
            total += c

    if email_verified:
        c = 5.0
        factors.append(ScoreFactor("email_verified", 0.05, c, "Work email verified"))
        total += c

    if title_seniority in {"c_level", "vp", "director"}:
        c = 12.0 if title_seniority == "c_level" else 8.0
        factors.append(
            ScoreFactor("seniority", 0.1, c, f"Decision-maker title ({title_seniority})")
        )
        total += c

    if days_since_created > 30 and not demo_requested and website_visits_30d == 0:
        c = min(15.0, (days_since_created - 30) * 0.3)
        factors.append(
            ScoreFactor("stale_lead", 0.08, -c, f"No activity for {days_since_created} days")
        )
        total -= c

    score = max(0.0, min(100.0, total))
    tier = _tier(score)
    factors.sort(key=lambda f: abs(f.contribution), reverse=True)
    return EntityScore(
        entity_id=entity_id,
        kind=EntityKind.LEAD,
        score=score,
        tier=tier,
        factors=factors,
        next_actions=_lead_actions(tier, factors),
    )


def score_opportunity(
    *,
    entity_id: str,
    amount: float = 0.0,
    stage: str = "discovery",
    days_in_stage: int = 0,
    close_date_days: int | None = None,
    champion_identified: bool = False,
    economic_buyer_engaged: bool = False,
    competitor_mentioned: bool = False,
    next_step_scheduled: bool = False,
    meetings_last_30d: int = 0,
    discount_pct: float = 0.0,
    product_fit_score: float | None = None,
) -> EntityScore:
    """Score an open opportunity for pipeline prioritization."""
    factors: list[ScoreFactor] = []
    total = 0.0

    stage_scores = {
        "discovery": 10,
        "qualification": 20,
        "proposal": 35,
        "negotiation": 50,
        "closed_won": 100,
        "closed_lost": 0,
    }
    stage_base = stage_scores.get(stage.lower(), 15)
    factors.append(
        ScoreFactor("stage", 0.2, stage_base * 0.4, f"Stage: {stage} ({days_in_stage} days)")
    )
    total += stage_base * 0.4

    if amount >= 100_000:
        c = 20.0
    elif amount >= 25_000:
        c = 12.0
    elif amount >= 5_000:
        c = 6.0
    else:
        c = 2.0 if amount > 0 else 0.0
    if c:
        factors.append(
            ScoreFactor("deal_size", 0.18, c, f"Deal value ${amount:,.0f}")
        )
        total += c

    if champion_identified:
        c = 15.0
        factors.append(ScoreFactor("champion", 0.15, c, "Internal champion identified"))
        total += c
    if economic_buyer_engaged:
        c = 18.0
        factors.append(
            ScoreFactor("economic_buyer", 0.18, c, "Economic buyer engaged in meetings")
        )
        total += c
    if next_step_scheduled:
        c = 10.0
        factors.append(ScoreFactor("next_step", 0.1, c, "Next step scheduled"))
        total += c

    if meetings_last_30d >= 3:
        c = min(12.0, meetings_last_30d * 3.0)
        factors.append(
            ScoreFactor(
                "meeting_velocity",
                0.12,
                c,
                f"{meetings_last_30d} meetings in last 30 days",
            )
        )
        total += c
    elif meetings_last_30d == 0 and stage.lower() not in {"closed_won", "closed_lost"}:
        c = 10.0
        factors.append(
            ScoreFactor("meeting_gap", 0.1, -c, "No meetings in last 30 days")
        )
        total -= c

    if close_date_days is not None:
        if close_date_days <= 14:
            c = 12.0
            factors.append(
                ScoreFactor("close_urgency", 0.12, c, f"Close date in {close_date_days} days")
            )
            total += c
        elif close_date_days > 90:
            c = 8.0
            factors.append(
                ScoreFactor("distant_close", 0.08, -c, f"Close date {close_date_days} days out")
            )
            total -= c

    if competitor_mentioned:
        c = 8.0
        factors.append(
            ScoreFactor("competitive", 0.08, -c, "Competitor mentioned in recent notes")
        )
        total -= c

    if discount_pct >= 25:
        c = min(15.0, discount_pct * 0.4)
        factors.append(
            ScoreFactor("heavy_discount", 0.1, -c, f"Discount request {discount_pct:.0f}%")
        )
        total -= c

    if product_fit_score is not None:
        if product_fit_score >= 0.75:
            c = product_fit_score * 12
            factors.append(
                ScoreFactor(
                    "product_fit",
                    0.12,
                    c,
                    f"Strong product fit ({product_fit_score:.0%})",
                )
            )
            total += c
        elif product_fit_score < 0.4:
            c = (0.4 - product_fit_score) * 15
            factors.append(
                ScoreFactor(
                    "product_mismatch",
                    0.1,
                    -c,
                    f"Weak product fit ({product_fit_score:.0%})",
                )
            )
            total -= c

    if days_in_stage > 45 and stage.lower() in {"proposal", "negotiation"}:
        c = min(20.0, (days_in_stage - 45) * 0.4)
        factors.append(
            ScoreFactor(
                "stage_stagnation",
                0.12,
                -c,
                f"Stalled {days_in_stage} days in {stage}",
            )
        )
        total -= c

    score = max(0.0, min(100.0, total))
    tier = _tier(score)
    factors.sort(key=lambda f: abs(f.contribution), reverse=True)
    return EntityScore(
        entity_id=entity_id,
        kind=EntityKind.OPPORTUNITY,
        score=score,
        tier=tier,
        factors=factors,
        next_actions=_opportunity_actions(tier, factors, stage),
    )


def score_batch(entities: list[dict[str, Any]]) -> list[EntityScore]:
    """Score a heterogeneous list of leads and opportunities."""
    results: list[EntityScore] = []
    for row in entities:
        kind = str(row.get("kind", "lead")).lower()
        entity_id = str(row.pop("entity_id", row.pop("id", "unknown")))
        params = {k: v for k, v in row.items() if k != "kind"}
        if kind == EntityKind.OPPORTUNITY.value:
            results.append(score_opportunity(entity_id=entity_id, **params))
        else:
            results.append(score_lead(entity_id=entity_id, **params))
    return sorted(results, key=lambda s: s.score, reverse=True)


def _lead_actions(tier: ScoreTier, factors: list[ScoreFactor]) -> list[str]:
    names = {f.name for f in factors}
    actions: list[str] = []
    if tier in {ScoreTier.HOT, ScoreTier.PRIORITY}:
        actions.append("Assign to AE and schedule discovery within 24 hours.")
    if "demo_requested" in names:
        actions.append("Confirm demo attendees and send prep materials.")
    if "stale_lead" in names:
        actions.append("Run a re-engagement sequence or mark as nurture.")
    if "industry_mismatch" in names:
        actions.append("Validate ICP fit before investing AE time.")
    if tier == ScoreTier.COLD and not actions:
        actions.append("Keep in marketing nurture; no immediate sales action.")
    if tier == ScoreTier.WARM and not actions:
        actions.append("Send targeted case study and propose a short call.")
    return actions


def _opportunity_actions(
    tier: ScoreTier,
    factors: list[ScoreFactor],
    stage: str,
) -> list[str]:
    names = {f.name for f in factors}
    actions: list[str] = []
    if "stage_stagnation" in names or "meeting_gap" in names:
        actions.append("Escalate to sales manager; reset mutual action plan.")
    if "competitive" in names:
        actions.append("Prepare competitive battlecard and executive sponsor outreach.")
    if tier == ScoreTier.PRIORITY:
        actions.append("Weekly exec review until close or clear loss signal.")
    if not names.intersection({"champion", "economic_buyer"}) and stage.lower() != "closed_won":
        actions.append("Multi-thread: identify champion and economic buyer contacts.")
    if "heavy_discount" in names:
        actions.append("Review discount approval path and value justification.")
    if tier == ScoreTier.COLD and not actions:
        actions.append("Deprioritize or move to nurture pipeline.")
    return actions
