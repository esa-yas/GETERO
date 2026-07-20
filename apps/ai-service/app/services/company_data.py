"""Company data bridge — fetches tenant metrics from the Getero API (with mocks)."""

from __future__ import annotations

from typing import Any

import httpx

from app.config import Settings, get_settings
from app.logging_config import get_logger

logger = get_logger(__name__)


class CompanyDataService:
    """Reads analytics / CRM / HR snapshots for NL analytics and reports."""

    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()

    async def fetch_metrics(
        self,
        *,
        org_id: str,
        modules: list[str],
        time_range: str | None = "last_90_days",
        auth_token: str | None = None,
    ) -> dict[str, Any]:
        url = f"{self.settings.api_base_url.rstrip('/')}/internal/ai/metrics"
        headers: dict[str, str] = {
            "X-Tenant-Id": org_id,
            "Accept": "application/json",
        }
        if auth_token:
            headers["Authorization"] = f"Bearer {auth_token}"
        elif self.settings.api_internal_token:
            headers["X-Internal-Token"] = self.settings.api_internal_token.get_secret_value()

        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                response = await client.get(
                    url,
                    headers=headers,
                    params={"modules": ",".join(modules), "range": time_range or "last_90_days"},
                )
                if response.status_code == 200:
                    data = response.json()
                    data["_source"] = "api"
                    return data
                logger.info(
                    "company_data_unavailable",
                    status=response.status_code,
                    org_id=org_id,
                )
        except httpx.HTTPError as exc:
            logger.info("company_data_fetch_failed", error=str(exc), org_id=org_id)

        return self._mock_metrics(org_id=org_id, modules=modules, time_range=time_range)

    def _mock_metrics(
        self,
        *,
        org_id: str,
        modules: list[str],
        time_range: str | None,
    ) -> dict[str, Any]:
        return {
            "_source": "mock",
            "org_id": org_id,
            "time_range": time_range,
            "modules": modules,
            "crm": {
                "revenue": {"current": 420_000, "previous": 510_000, "delta_pct": -17.6},
                "deals_won": {"current": 38, "previous": 52, "delta_pct": -26.9},
                "pipeline_value": 1_250_000,
                "top_loss_reasons": [
                    "competitor_pricing",
                    "longer_sales_cycle",
                    "churn_in_enterprise_segment",
                ],
            },
            "hr": {
                "headcount": 186,
                "attrition_pct": 8.4,
                "open_roles": 12,
            },
            "projects": {
                "on_track_pct": 71,
                "overdue_tasks": 24,
            },
            "lms": {
                "active_learners": 94,
                "completion_rate_pct": 63,
            },
        }


def get_company_data_service() -> CompanyDataService:
    return CompanyDataService()
