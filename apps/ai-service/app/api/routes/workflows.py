"""Workflow execution routes."""

from __future__ import annotations

from fastapi import APIRouter

from app.agents.workflow_agent import get_workflow_agent
from app.middleware.auth import RequireAuth
from app.middleware.tenant import RequireTenant
from app.models.schemas import WorkflowRunRequest, WorkflowRunResponse

router = APIRouter(prefix="/v1", tags=["workflows"])


@router.post("/workflows/run", response_model=WorkflowRunResponse)
async def run_workflow(
    body: WorkflowRunRequest,
    _auth: RequireAuth,
    tenant: RequireTenant,
) -> WorkflowRunResponse:
    agent = get_workflow_agent()
    return await agent.run(
        body.workflow,
        org_id=tenant.org_id,
        collection=tenant.collection,
        payload=body.input,
    )
