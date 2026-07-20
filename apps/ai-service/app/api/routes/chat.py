"""Chat / company knowledge assistant routes."""

from __future__ import annotations

from fastapi import APIRouter

from app.agents.assistant_agent import get_assistant_agent
from app.middleware.auth import RequireAuth
from app.middleware.tenant import RequireTenant
from app.models.schemas import ChatRequest, ChatResponse

router = APIRouter(prefix="/v1", tags=["chat"])


@router.post("/chat", response_model=ChatResponse)
async def chat(
    body: ChatRequest,
    _auth: RequireAuth,
    tenant: RequireTenant,
) -> ChatResponse:
    agent = get_assistant_agent()
    return await agent.run(
        body.messages,
        collection=tenant.collection,
        use_rag=body.use_rag,
        top_k=body.top_k,
    )
