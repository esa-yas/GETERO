"""Customer churn risk scoring heuristics.

Combines engagement, support, billing, and product-usage signals into a
0–100 risk score with explainable factors. Used by the analytics agent and
workflow automations as a deterministic baseline before LLM narrative.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum
from typing import Any


class RiskBand(str, Enum):
    LOW = "low"
    MODERATE = "moderate"
    HIGH = "high"
    CRITICAL = "critical"


@dataclass(slots=True)
class ChurnFactor:
    name: str
    weight: float
    contribution: float
    detail: str


@dataclass(slots=True)
class ChurnScore:
    score: float
    band: RiskBand
    factors: list[ChurnFactor] = field(default_factory=list)
    recommendations: list[str] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        return {
            "score": round(self.score, 2),
            "band": self.band.value,
            "factors": [
                {
                    "name": f.name,
                    "weight": f.weight,
                    "contribution": round(f.contribution, 2),
                    "detail": f.detail,
                }
                for f in self.factors
            ],
            "recommendations": self.recommendations,
        }


def _band(score: float) -> RiskBand:
    if score >= 80:
        return RiskBand.CRITICAL
    if score >= 60:
        return RiskBand.HIGH
    if score >= 35:
        return RiskBand.MODERATE
    return RiskBand.LOW


def score_churn(
    *,
    days_since_login: int = 0,
    support_tickets_30d: int = 0,
    open_critical_tickets: int = 0,
    nps: float | None = None,
    health_score: float | None = None,
    unpaid_invoices: int = 0,
    days_past_due: int = 0,
    seat_utilization: float | None = None,
    feature_adoption: float | None = None,
    contract_days_remaining: int | None = None,
    sentiment_score: float | None = None,
) -> ChurnScore:
    """Compute an explainable churn risk score from structured account signals.

    All inputs are optional; missing signals simply contribute nothing.
    Weights are intentionally conservative so a single red flag cannot dominate.
    """
    factors: list[ChurnFactor] = []
    total = 0.0

    # Login recency
    if days_since_login >= 30:
        c = min(25.0, 8.0 + days_since_login * 0.4)
        factors.append(
            ChurnFactor("login_recency", 0.2, c, f"No login for {days_since_login} days")
        )
        total += c
    elif days_since_login >= 14:
        c = 10.0
        factors.append(
            ChurnFactor("login_recency", 0.2, c, f"Quiet for {days_since_login} days")
        )
        total += c

    # Support load
    if support_tickets_30d >= 5:
        c = min(20.0, support_tickets_30d * 2.5)
        factors.append(
            ChurnFactor(
                "support_volume",
                0.15,
                c,
                f"{support_tickets_30d} tickets in last 30 days",
            )
        )
        total += c
    if open_critical_tickets > 0:
        c = min(20.0, open_critical_tickets * 10.0)
        factors.append(
            ChurnFactor(
                "critical_tickets",
                0.15,
                c,
                f"{open_critical_tickets} open critical ticket(s)",
            )
        )
        total += c

    # NPS / health
    if nps is not None and nps < 30:
        c = 15.0 if nps < 0 else 10.0
        factors.append(ChurnFactor("nps", 0.1, c, f"NPS is {nps:.0f}"))
        total += c
    if health_score is not None and health_score < 60:
        c = (60 - health_score) * 0.4
        factors.append(
            ChurnFactor("health_score", 0.15, c, f"Health score {health_score:.0f}/100")
        )
        total += c

    # Billing distress
    if unpaid_invoices > 0:
        c = min(20.0, unpaid_invoices * 7.0)
        factors.append(
            ChurnFactor("unpaid_invoices", 0.15, c, f"{unpaid_invoices} unpaid invoice(s)")
        )
        total += c
    if days_past_due >= 15:
        c = min(20.0, days_past_due * 0.8)
        factors.append(
            ChurnFactor("past_due", 0.15, c, f"{days_past_due} days past due")
        )
        total += c

    # Product adoption
    if seat_utilization is not None and seat_utilization < 0.4:
        c = (0.4 - seat_utilization) * 40
        factors.append(
            ChurnFactor(
                "seat_utilization",
                0.1,
                c,
                f"Seat utilization {seat_utilization:.0%}",
            )
        )
        total += c
    if feature_adoption is not None and feature_adoption < 0.3:
        c = (0.3 - feature_adoption) * 35
        factors.append(
            ChurnFactor(
                "feature_adoption",
                0.1,
                c,
                f"Feature adoption {feature_adoption:.0%}",
            )
        )
        total += c

    # Contract proximity
    if contract_days_remaining is not None and contract_days_remaining <= 60:
        c = 12.0 if contract_days_remaining <= 30 else 6.0
        factors.append(
            ChurnFactor(
                "renewal_window",
                0.1,
                c,
                f"Renewal in {contract_days_remaining} days",
            )
        )
        total += c

    # Sentiment
    if sentiment_score is not None and sentiment_score < -0.2:
        c = abs(sentiment_score) * 15
        factors.append(
            ChurnFactor(
                "sentiment",
                0.1,
                c,
                f"Negative sentiment score {sentiment_score:.2f}",
            )
        )
        total += c

    score = max(0.0, min(100.0, total))
    band = _band(score)
    recommendations = _recommendations(band, factors)
    factors.sort(key=lambda f: f.contribution, reverse=True)
    return ChurnScore(score=score, band=band, factors=factors, recommendations=recommendations)


def _recommendations(band: RiskBand, factors: list[ChurnFactor]) -> list[str]:
    names = {f.name for f in factors}
    out: list[str] = []
    if "login_recency" in names:
        out.append("Schedule a CSM check-in and share a product value recap.")
    if "critical_tickets" in names or "support_volume" in names:
        out.append("Escalate open tickets and communicate an ETA to the customer.")
    if "unpaid_invoices" in names or "past_due" in names:
        out.append("Coordinate with finance on payment plans and unblock access if needed.")
    if "seat_utilization" in names or "feature_adoption" in names:
        out.append("Offer a guided enablement session focused on unused modules.")
    if "renewal_window" in names:
        out.append("Start renewal conversation early with a success plan.")
    if "sentiment" in names or "nps" in names:
        out.append("Acknowledge recent friction and share a remediation timeline.")
    if band in {RiskBand.HIGH, RiskBand.CRITICAL} and not out:
        out.append("Assign an executive sponsor and create a 30-day save plan.")
    if band == RiskBand.LOW and not out:
        out.append("Continue nurture cadence; no immediate intervention required.")
    return out
