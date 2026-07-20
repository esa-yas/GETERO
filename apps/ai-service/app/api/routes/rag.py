"""RAG ingest and query routes."""

from __future__ import annotations

from fastapi import APIRouter

from app.middleware.auth import RequireAuth
from app.middleware.tenant import RequireTenant
from app.models.schemas import (
    IngestRequest,
    IngestResponse,
    MeetingSummarizeRequest,
    MeetingSummarizeResponse,
    RagQueryRequest,
    RagQueryResponse,
)
from app.rag.ingest import get_document_ingestor
from app.rag.retriever import get_rag_retriever
from app.services.llm import get_llm_service

router = APIRouter(prefix="/v1", tags=["rag"])


@router.post("/rag/ingest", response_model=IngestResponse)
async def ingest_documents(
    body: IngestRequest,
    _auth: RequireAuth,
    tenant: RequireTenant,
) -> IngestResponse:
    ingestor = get_document_ingestor()
    collection = body.collection or tenant.collection
    result = await ingestor.ingest(
        body.documents,
        collection=collection,
        org_id=tenant.org_id,
    )
    return IngestResponse(
        ingested=result.ingested,
        chunks=result.chunks,
        collection=result.collection,
        document_ids=result.document_ids,
    )


@router.post("/rag/query", response_model=RagQueryResponse)
async def query_rag(
    body: RagQueryRequest,
    _auth: RequireAuth,
    tenant: RequireTenant,
) -> RagQueryResponse:
    retriever = get_rag_retriever()
    collection = body.collection or tenant.collection
    result = await retriever.retrieve(
        body.query,
        collection=collection,
        top_k=body.top_k,
        filters=body.filters or None,
        generate_answer=body.generate_answer,
    )
    return RagQueryResponse(
        query=body.query,
        hits=result.hits,
        answer=result.answer,
        mocked=result.mocked,
    )


@router.post("/meetings/summarize", response_model=MeetingSummarizeResponse)
async def summarize_meeting(
    body: MeetingSummarizeRequest,
    _auth: RequireAuth,
    _tenant: RequireTenant,
) -> MeetingSummarizeResponse:
    llm = get_llm_service()
    title = body.title or "Meeting summary"
    system = (
        "You are Getero Meeting Analyst. Produce a clear summary, key points, "
        "decisions, and action items from the transcript."
    )
    user = (
        f"Title: {title}\n"
        f"Attendees: {', '.join(body.attendees) or 'n/a'}\n"
        f"Language: {body.language}\n\n"
        f"Transcript:\n{body.transcript}"
    )
    result = await llm.complete(system=system, user=user)

    # Lightweight structure for UI clients even in mock mode
    lines = [ln.strip("-• ").strip() for ln in body.transcript.splitlines() if ln.strip()]
    key_points = lines[:5] or ["Discussed agenda items"]
    action_items = [
        ln for ln in lines if any(k in ln.lower() for k in ("action", "todo", "follow", "assign"))
    ][:5]
    if not action_items:
        action_items = ["Capture owners and due dates for open items"]

    return MeetingSummarizeResponse(
        title=title,
        summary=result.content,
        key_points=key_points,
        action_items=action_items,
        decisions=[],
        mocked=result.mocked,
    )
