"""Embedding generation routes."""

from __future__ import annotations

from fastapi import APIRouter

from app.middleware.auth import RequireAuth
from app.middleware.tenant import RequireTenant
from app.models.schemas import EmbeddingRequest, EmbeddingResponse
from app.services.embeddings import get_embedding_service

router = APIRouter(prefix="/v1", tags=["embeddings"])


@router.post("/embeddings", response_model=EmbeddingResponse)
async def create_embeddings(
    body: EmbeddingRequest,
    _auth: RequireAuth,
    _tenant: RequireTenant,
) -> EmbeddingResponse:
    service = get_embedding_service()
    result = await service.embed(body.texts, model=body.model)
    return EmbeddingResponse(
        embeddings=result.embeddings,
        model=result.model,
        dimensions=result.dimensions,
        mocked=result.mocked,
    )
