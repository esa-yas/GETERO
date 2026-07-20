"""Natural-language analytics agent."""

from __future__ import annotations

import json

from app.logging_config import get_logger
from app.models.schemas import AnalyticsInsight, AnalyticsQueryResponse
from app.services.company_data import CompanyDataService, get_company_data_service
from app.services.llm import LLMService, get_llm_service

logger = get_logger(__name__)


class AnalyticsAgent:
    """Explains business metric movements (e.g. why sales decreased)."""

    def __init__(
        self,
        llm: LLMService | None = None,
        company_data: CompanyDataService | None = None,
    ) -> None:
        self.llm = llm or get_llm_service()
        self.company_data = company_data or get_company_data_service()

    async def run(
        self,
        question: str,
        *,
        org_id: str,
        modules: list[str],
        time_range: str | None = "last_90_days",
        auth_token: str | None = None,
    ) -> AnalyticsQueryResponse:
        metrics = await self.company_data.fetch_metrics(
            org_id=org_id,
            modules=modules,
            time_range=time_range,
            auth_token=auth_token,
        )
        mocked_data = metrics.get("_source") == "mock"

        system = (
            "You are Getero Analytics Copilot. Explain metric changes with clear causes "
            "and recommended actions. Prefer structured reasoning over vague statements."
        )
        user = (
            f"Question: {question}\n"
            f"Time range: {time_range}\n"
            f"Metrics JSON:\n{json.dumps(metrics, indent=2)}"
        )
        result = await self.llm.complete(system=system, user=user)

        crm = metrics.get("crm") or {}
        revenue = crm.get("revenue") or {}
        insights = [
            AnalyticsInsight(
                title="Revenue movement",
                detail=(
                    f"Revenue moved from {revenue.get('previous')} to {revenue.get('current')} "
                    f"({revenue.get('delta_pct')}%)."
                ),
                metric="revenue",
                delta_pct=float(revenue.get("delta_pct") or 0.0),
                confidence=0.82 if not mocked_data else 0.55,
            ),
            AnalyticsInsight(
                title="Pipeline & win rate pressure",
                detail=(
                    "Deals won declined while loss reasons include competitor pricing "
                    "and longer enterprise cycles."
                ),
                metric="deals_won",
                delta_pct=float((crm.get("deals_won") or {}).get("delta_pct") or 0.0),
                confidence=0.75 if not mocked_data else 0.5,
            ),
        ]

        actions = [
            "Review discounting policy on enterprise opportunities.",
            "Accelerate stalled deals older than 45 days in the pipeline.",
            "Compare win/loss notes for competitor pricing mentions.",
        ]

        logger.info("analytics_agent_complete", org_id=org_id, mocked=result.mocked or mocked_data)
        return AnalyticsQueryResponse(
            question=question,
            summary=result.content,
            insights=insights,
            suggested_actions=actions,
            mocked=result.mocked or mocked_data,
        )


def get_analytics_agent() -> AnalyticsAgent:
    return AnalyticsAgent()
