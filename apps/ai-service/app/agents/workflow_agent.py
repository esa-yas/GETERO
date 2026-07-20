"""Workflow orchestration agent — dispatches LangGraph-style graphs."""

from __future__ import annotations

from typing import Any

from app.graphs.assistant_graph import AssistantGraph, get_assistant_graph
from app.logging_config import get_logger
from app.models.schemas import WorkflowRunResponse
from app.agents.analytics_agent import AnalyticsAgent, get_analytics_agent
from app.agents.tutor_agent import TutorAgent, get_tutor_agent
from app.services.llm import LLMService, get_llm_service
from app.services.company_data import CompanyDataService, get_company_data_service

logger = get_logger(__name__)


class WorkflowAgent:
    """Runs named AI workflows with step telemetry."""

    def __init__(
        self,
        assistant_graph: AssistantGraph | None = None,
        analytics: AnalyticsAgent | None = None,
        tutor: TutorAgent | None = None,
        llm: LLMService | None = None,
        company_data: CompanyDataService | None = None,
    ) -> None:
        self.assistant_graph = assistant_graph or get_assistant_graph()
        self.analytics = analytics or get_analytics_agent()
        self.tutor = tutor or get_tutor_agent()
        self.llm = llm or get_llm_service()
        self.company_data = company_data or get_company_data_service()

    async def run(
        self,
        workflow: str,
        *,
        org_id: str,
        collection: str,
        payload: dict[str, Any],
    ) -> WorkflowRunResponse:
        steps: list[dict[str, Any]] = [{"name": "accepted", "status": "ok", "workflow": workflow}]

        try:
            if workflow == "assistant":
                question = str(payload.get("question") or payload.get("query") or "")
                graph_result = await self.assistant_graph.invoke(
                    question=question,
                    collection=collection,
                    org_id=org_id,
                )
                steps.extend(graph_result["steps"])
                return WorkflowRunResponse(
                    workflow=workflow,
                    status="completed",
                    steps=steps,
                    result=graph_result["result"],
                    mocked=bool(graph_result.get("mocked")),
                )

            if workflow == "analytics":
                response = await self.analytics.run(
                    str(payload.get("question") or "Why did sales decrease?"),
                    org_id=org_id,
                    modules=list(payload.get("modules") or ["crm", "analytics"]),
                    time_range=payload.get("time_range"),
                )
                steps.append({"name": "analytics_agent", "status": "ok"})
                return WorkflowRunResponse(
                    workflow=workflow,
                    status="completed",
                    steps=steps,
                    result=response.model_dump(),
                    mocked=response.mocked,
                )

            if workflow == "tutor":
                response = await self.tutor.run(
                    course_id=str(payload.get("course_id") or "unknown"),
                    question=str(payload.get("question") or ""),
                    learner_level=str(payload.get("learner_level") or "intermediate"),
                    lesson_id=payload.get("lesson_id"),
                    context=payload.get("context"),
                )
                steps.append({"name": "tutor_agent", "status": "ok"})
                return WorkflowRunResponse(
                    workflow=workflow,
                    status="completed",
                    steps=steps,
                    result=response.model_dump(),
                    mocked=response.mocked,
                )

            if workflow == "report":
                metrics = await self.company_data.fetch_metrics(
                    org_id=org_id,
                    modules=list(payload.get("modules") or ["crm", "hr", "projects"]),
                    time_range=payload.get("time_range"),
                )
                steps.append({"name": "fetch_metrics", "status": "ok"})
                title = str(payload.get("title") or "Getero Executive Report")
                llm = await self.llm.complete(
                    system="You are Getero Report Writer. Produce a concise markdown report.",
                    user=f"Title: {title}\nMetrics: {metrics}",
                )
                steps.append({"name": "generate_report", "status": "ok"})
                return WorkflowRunResponse(
                    workflow=workflow,
                    status="completed",
                    steps=steps,
                    result={"title": title, "content": llm.content, "metrics_source": metrics.get("_source")},
                    mocked=llm.mocked or metrics.get("_source") == "mock",
                )

            steps.append({"name": "unknown_workflow", "status": "error"})
            return WorkflowRunResponse(
                workflow=workflow,
                status="failed",
                steps=steps,
                result={"error": f"Unknown workflow: {workflow}"},
                mocked=False,
            )
        except Exception as exc:  # noqa: BLE001
            logger.exception("workflow_failed", workflow=workflow, error=str(exc))
            steps.append({"name": "exception", "status": "error", "detail": str(exc)})
            return WorkflowRunResponse(
                workflow=workflow,
                status="failed",
                steps=steps,
                result={"error": str(exc)},
                mocked=False,
            )


def get_workflow_agent() -> WorkflowAgent:
    return WorkflowAgent()
