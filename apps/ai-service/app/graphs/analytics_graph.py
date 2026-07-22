"""Analytics LangGraph-style state machine.

Pipeline: parse question → fetch metrics → detect anomalies → draft answer.
Uses LangGraph when available; otherwise runs an equivalent sequential graph.
"""

from __future__ import annotations

import json
from typing import Any, TypedDict

from app.logging_config import get_logger
from app.services.anomaly import detect_all
from app.services.company_data import CompanyDataService, get_company_data_service
from app.services.llm import LLMService, get_llm_service
from app.services.nl_query import AnalyticsQueryIR, parse_analytics_question

logger = get_logger(__name__)


class AnalyticsState(TypedDict, total=False):
    question: str
    org_id: str
    modules: list[str]
    time_range: str | None
    auth_token: str | None
    parsed: dict[str, Any]
    metrics: dict[str, Any]
    anomalies: dict[str, Any]
    answer: str
    mocked: bool
    steps: list[dict[str, Any]]
    error: str | None


class AnalyticsGraph:
    """Parse → fetch → detect → respond graph for NL analytics questions."""

    def __init__(
        self,
        company_data: CompanyDataService | None = None,
        llm: LLMService | None = None,
    ) -> None:
        self.company_data = company_data or get_company_data_service()
        self.llm = llm or get_llm_service()
        self._compiled = self._try_compile_langgraph()

    def _try_compile_langgraph(self) -> Any | None:
        try:
            from langgraph.graph import END, StateGraph

            graph: Any = StateGraph(AnalyticsState)
            graph.add_node("parse", self._node_parse)
            graph.add_node("fetch", self._node_fetch)
            graph.add_node("detect", self._node_detect)
            graph.add_node("draft", self._node_draft)
            graph.set_entry_point("parse")
            graph.add_edge("parse", "fetch")
            graph.add_edge("fetch", "detect")
            graph.add_edge("detect", "draft")
            graph.add_edge("draft", END)
            compiled = graph.compile()
            logger.info("analytics_graph_compiled", backend="langgraph")
            return compiled
        except Exception as exc:  # noqa: BLE001
            logger.info("analytics_graph_fallback", reason=str(exc))
            return None

    async def _node_parse(self, state: AnalyticsState) -> AnalyticsState:
        steps = list(state.get("steps") or [])
        ir: AnalyticsQueryIR = parse_analytics_question(state["question"])
        modules = state.get("modules") or ir.modules or ["crm", "analytics"]
        time_range = state.get("time_range") or ir.time_range.value
        steps.append(
            {
                "name": "parse",
                "status": "ok",
                "metrics": [m.value for m in ir.metrics],
                "time_range": time_range,
            }
        )
        return {
            **state,
            "parsed": ir.to_dict(),
            "modules": modules,
            "time_range": time_range,
            "steps": steps,
        }

    async def _node_fetch(self, state: AnalyticsState) -> AnalyticsState:
        steps = list(state.get("steps") or [])
        metrics = await self.company_data.fetch_metrics(
            org_id=state["org_id"],
            modules=list(state.get("modules") or ["crm"]),
            time_range=state.get("time_range"),
            auth_token=state.get("auth_token"),
        )
        mocked = metrics.get("_source") == "mock"
        steps.append(
            {
                "name": "fetch",
                "status": "ok",
                "source": metrics.get("_source", "unknown"),
                "modules": state.get("modules"),
            }
        )
        return {
            **state,
            "metrics": metrics,
            "mocked": bool(state.get("mocked")) or mocked,
            "steps": steps,
        }

    async def _node_detect(self, state: AnalyticsState) -> AnalyticsState:
        steps = list(state.get("steps") or [])
        metrics = state.get("metrics") or {}
        anomalies: dict[str, Any] = {}

        for module, payload in metrics.items():
            if module.startswith("_") or not isinstance(payload, dict):
                continue
            for key, value in payload.items():
                if not isinstance(value, dict):
                    continue
                series = value.get("series") or value.get("history")
                if isinstance(series, list) and len(series) >= 5:
                    reports = detect_all([float(x) for x in series])
                    flagged = {
                        name: report.to_dict()
                        for name, report in reports.items()
                        if report.count > 0
                    }
                    if flagged:
                        anomalies[f"{module}.{key}"] = flagged

        # Fallback: inspect revenue delta if no time series present
        if not anomalies:
            crm = metrics.get("crm") or {}
            revenue = crm.get("revenue") or {}
            delta = revenue.get("delta_pct")
            if isinstance(delta, (int, float)) and abs(delta) >= 15:
                anomalies["crm.revenue"] = {
                    "percent_change": {
                        "count": 1,
                        "note": f"Revenue delta {delta}% exceeds 15% threshold",
                    }
                }

        steps.append(
            {
                "name": "detect",
                "status": "ok",
                "anomaly_keys": list(anomalies.keys()),
            }
        )
        return {**state, "anomalies": anomalies, "steps": steps}

    async def _node_draft(self, state: AnalyticsState) -> AnalyticsState:
        steps = list(state.get("steps") or [])
        parsed = state.get("parsed") or {}
        metrics = state.get("metrics") or {}
        anomalies = state.get("anomalies") or {}

        system = (
            "You are Getero Analytics Copilot. Answer the business question using "
            "the provided metrics and anomaly signals. Be specific, cite numbers, "
            "and recommend 2–3 next actions."
        )
        user = (
            f"Question: {state['question']}\n"
            f"Parsed intent: {json.dumps(parsed, indent=2)}\n"
            f"Metrics:\n{json.dumps(metrics, indent=2)}\n\n"
            f"Anomalies:\n{json.dumps(anomalies, indent=2)}"
        )
        result = await self.llm.complete(system=system, user=user)
        steps.append({"name": "draft", "status": "ok", "model": result.model})
        return {
            **state,
            "answer": result.content,
            "mocked": bool(state.get("mocked")) or result.mocked,
            "steps": steps,
        }

    async def invoke(
        self,
        *,
        question: str,
        org_id: str,
        modules: list[str] | None = None,
        time_range: str | None = "last_90_days",
        auth_token: str | None = None,
    ) -> dict[str, Any]:
        initial: AnalyticsState = {
            "question": question,
            "org_id": org_id,
            "modules": modules or ["crm", "analytics"],
            "time_range": time_range,
            "auth_token": auth_token,
            "steps": [],
            "mocked": False,
            "parsed": {},
            "metrics": {},
            "anomalies": {},
            "answer": "",
            "error": None,
        }

        if self._compiled is not None:
            final_state: AnalyticsState = await self._compiled.ainvoke(initial)
        else:
            state = await self._node_parse(initial)
            state = await self._node_fetch(state)
            state = await self._node_detect(state)
            final_state = await self._node_draft(state)

        return {
            "steps": list(final_state.get("steps") or []),
            "mocked": bool(final_state.get("mocked")),
            "result": {
                "question": question,
                "answer": final_state.get("answer", ""),
                "parsed": final_state.get("parsed") or {},
                "anomalies": final_state.get("anomalies") or {},
                "metrics_source": (final_state.get("metrics") or {}).get("_source"),
            },
        }


def get_analytics_graph() -> AnalyticsGraph:
    return AnalyticsGraph()
