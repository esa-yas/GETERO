"""Health and readiness endpoints."""

from __future__ import annotations

from fastapi import APIRouter

from app import __version__
from app.config import get_settings
from app.models.schemas import HealthResponse, ReadyResponse
from app.rag.vectorstore import get_vector_store
from app.services.llm import get_llm_service

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    settings = get_settings()
    return HealthResponse(
        status="ok",
        service=settings.app_name,
        version=__version__,
        environment=settings.environment,
    )


@router.get("/ready", response_model=ReadyResponse)
async def ready() -> ReadyResponse:
    settings = get_settings()
    store = get_vector_store()
    llm = get_llm_service()
    vector_ok = await store.health()
    # Ready even in mock mode; degraded only if vector store fails hard.
    checks = {
        "vector_store": vector_ok,
        "config": True,
        "llm_or_mock": llm.available or settings.mock_llm_when_missing_key,
    }
    status = "ready" if all(checks.values()) else "not_ready"
    return ReadyResponse(
        status=status,
        checks=checks,
        llm_available=llm.available,
        vector_backend=settings.vector_store_backend,
    )
