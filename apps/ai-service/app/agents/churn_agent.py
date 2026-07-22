"""Churn risk agent — deterministic scoring plus optional LLM narrative."""

from __future__ import annotations

import json
from dataclasses import dataclass, field
from typing import Any

from app.logging_config import get_logger
from app.services.churn import ChurnScore, RiskBand, score_churn
from app.services.llm import LLMService, get_llm_service

logger = get_logger(__name__)


@dataclass(slots=True)
class ChurnAgentResult:
    """Structured churn assessment returned to callers and workflows."""

    score: ChurnScore
    narrative: str | None = None
    mocked: bool = False
    account_id: str | None = None

    def to_dict(self) -> dict[str, Any]:
        payload: dict[str, Any] = {
            "score": self.score.to_dict(),
            "mocked": self.mocked,
        }
        if self.narrative:
            payload["narrative"] = self.narrative
        if self.account_id:
            payload["account_id"] = self.account_id
        return payload


class ChurnAgent:
    """Scores account churn risk and optionally produces a CSM-facing narrative."""

    def __init__(self, llm: LLMService | None = None) -> None:
        self.llm = llm or get_llm_service()

    async def run(
        self,
        *,
        account_id: str | None = None,
        include_narrative: bool = True,
        **signals: Any,
    ) -> ChurnAgentResult:
        churn = score_churn(**signals)
        narrative: str | None = None
        mocked = False

        if include_narrative:
            narrative, mocked = await self._generate_narrative(churn, account_id=account_id)

        logger.info(
            "churn_agent_complete",
            account_id=account_id,
            band=churn.band.value,
            score=round(churn.score, 2),
            mocked=mocked,
        )
        return ChurnAgentResult(
            score=churn,
            narrative=narrative,
            mocked=mocked,
            account_id=account_id,
        )

    async def run_batch(
        self,
        accounts: list[dict[str, Any]],
        *,
        include_narrative: bool = False,
    ) -> list[ChurnAgentResult]:
        """Score multiple accounts; narratives are off by default for throughput."""
        results: list[ChurnAgentResult] = []
        for row in accounts:
            account_id = str(row.pop("account_id", row.pop("id", ""))) or None
            results.append(
                await self.run(
                    account_id=account_id,
                    include_narrative=include_narrative,
                    **row,
                )
            )
        return results

    async def _generate_narrative(
        self,
        churn: ChurnScore,
        *,
        account_id: str | None,
    ) -> tuple[str, bool]:
        top_factors = churn.factors[:5]
        factor_lines = "\n".join(
            f"- {f.name}: {f.detail} (contribution {f.contribution:.1f})"
            for f in top_factors
        )
        system = (
            "You are Getero Customer Success Copilot. Write a concise, actionable "
            "churn-risk brief for a CSM. Lead with risk level, cite top drivers, "
            "and end with 2–3 concrete next steps. Avoid jargon."
        )
        user = (
            f"Account: {account_id or 'unknown'}\n"
            f"Risk band: {churn.band.value}\n"
            f"Score: {churn.score:.1f}/100\n\n"
            f"Top factors:\n{factor_lines or '(none flagged)'}\n\n"
            f"System recommendations:\n"
            + "\n".join(f"- {r}" for r in churn.recommendations)
        )
        result = await self.llm.complete(system=system, user=user, max_tokens=512)
        return result.content, result.mocked

    def prioritize(
        self,
        results: list[ChurnAgentResult],
        *,
        min_band: RiskBand = RiskBand.MODERATE,
    ) -> list[ChurnAgentResult]:
        """Return accounts at or above a risk band, highest score first."""
        order = {
            RiskBand.LOW: 0,
            RiskBand.MODERATE: 1,
            RiskBand.HIGH: 2,
            RiskBand.CRITICAL: 3,
        }
        threshold = order[min_band]
        filtered = [r for r in results if order[r.score.band] >= threshold]
        return sorted(filtered, key=lambda r: r.score.score, reverse=True)


def get_churn_agent() -> ChurnAgent:
    return ChurnAgent()
