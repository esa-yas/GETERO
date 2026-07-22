"""Getero AI Service — FastAPI entrypoint."""

from __future__ import annotations

from contextlib import asynccontextmanager
from typing import AsyncIterator

import structlog
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app import __version__
from app.api.routes import chat, embeddings, health, insights, rag, reports, workflows
from app.config import get_settings
from app.logging_config import configure_logging, get_logger

logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    settings = get_settings()
    configure_logging(
        settings.log_level,
        json_logs=settings.environment in {"staging", "production"},
    )
    logger.info(
        "ai_service_starting",
        version=__version__,
        environment=settings.environment,
        vector_backend=settings.vector_store_backend,
        llm_available=settings.llm_available,
    )
    yield
    logger.info("ai_service_stopped")


def create_app() -> FastAPI:
    settings = get_settings()
    application = FastAPI(
        title=settings.app_name,
        version=__version__,
        description=(
            "Getero AI microservice: company knowledge RAG, NL analytics, "
            "reports, meeting summaries, LMS tutoring, and LangGraph workflows."
        ),
        lifespan=lifespan,
        docs_url="/docs",
        redoc_url="/redoc",
        openapi_url="/openapi.json",
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @application.middleware("http")
    async def bind_request_context(request: Request, call_next):  # type: ignore[no-untyped-def]
        structlog.contextvars.clear_contextvars()
        structlog.contextvars.bind_contextvars(
            path=request.url.path,
            method=request.method,
            tenant=request.headers.get("X-Tenant-Id"),
        )
        response = await call_next(request)
        return response

    @application.exception_handler(Exception)
    async def unhandled_exception_handler(_request: Request, exc: Exception) -> JSONResponse:
        logger.exception("unhandled_exception", error=str(exc))
        return JSONResponse(
            status_code=500,
            content={"detail": "Internal server error", "type": type(exc).__name__},
        )

    application.include_router(health.router)
    application.include_router(chat.router)
    application.include_router(rag.router)
    application.include_router(reports.router)
    application.include_router(workflows.router)
    application.include_router(embeddings.router)
    application.include_router(insights.router)

    return application


app = create_app()


def run() -> None:
    import uvicorn

    settings = get_settings()
    uvicorn.run(
        "app.main:app",
        host=settings.host,
        port=settings.port,
        reload=settings.environment == "development",
    )


if __name__ == "__main__":
    run()
