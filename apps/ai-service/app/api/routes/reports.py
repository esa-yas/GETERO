"""Report and analytics routes."""

from __future__ import annotations

from datetime import UTC, datetime

from fastapi import APIRouter

from app.agents.analytics_agent import get_analytics_agent
from app.middleware.auth import RequireAuth
from app.middleware.tenant import RequireTenant
from app.models.schemas import (
    AnalyticsQueryRequest,
    AnalyticsQueryResponse,
    ReportGenerateRequest,
    ReportGenerateResponse,
    TutorAskRequest,
    TutorAskResponse,
)
from app.agents.tutor_agent import get_tutor_agent
from app.services.company_data import get_company_data_service
from app.services.llm import get_llm_service

router = APIRouter(prefix="/v1", tags=["reports"])


@router.post("/analytics/query", response_model=AnalyticsQueryResponse)
async def analytics_query(
    body: AnalyticsQueryRequest,
    _auth: RequireAuth,
    tenant: RequireTenant,
) -> AnalyticsQueryResponse:
    agent = get_analytics_agent()
    return await agent.run(
        body.question,
        org_id=tenant.org_id,
        modules=body.modules,
        time_range=body.time_range,
    )


@router.post("/reports/generate", response_model=ReportGenerateResponse)
async def generate_report(
    body: ReportGenerateRequest,
    _auth: RequireAuth,
    tenant: RequireTenant,
) -> ReportGenerateResponse:
    company = get_company_data_service()
    llm = get_llm_service()
    metrics = await company.fetch_metrics(
        org_id=tenant.org_id,
        modules=["crm", "hr", "projects", "lms"],
    )
    title = body.title or f"Getero {body.report_type.replace('_', ' ').title()}"
    sections = body.sections or ["overview", "highlights", "risks", "recommendations"]
    system = (
        f"You are Getero Report Writer. Produce a {body.format} report for {body.audience}. "
        f"Include sections: {', '.join(sections)}."
    )
    user = (
        f"Report type: {body.report_type}\n"
        f"Title: {title}\n"
        f"Context: {body.context}\n"
        f"Metrics: {metrics}"
    )
    result = await llm.complete(system=system, user=user)
    return ReportGenerateResponse(
        title=title,
        report_type=body.report_type,
        content=result.content,
        format=body.format,
        generated_at=datetime.now(UTC),
        mocked=result.mocked or metrics.get("_source") == "mock",
    )


@router.post("/tutor/ask", response_model=TutorAskResponse)
async def tutor_ask(
    body: TutorAskRequest,
    _auth: RequireAuth,
    _tenant: RequireTenant,
) -> TutorAskResponse:
    agent = get_tutor_agent()
    return await agent.run(
        course_id=body.course_id,
        lesson_id=body.lesson_id,
        question=body.question,
        learner_level=body.learner_level,
        context=body.context,
    )
