"""Pydantic request/response schemas for the Getero AI service."""

from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Any, Literal

from pydantic import BaseModel, Field, HttpUrl


class Role(str, Enum):
    SYSTEM = "system"
    USER = "user"
    ASSISTANT = "assistant"
    TOOL = "tool"


class ChatMessage(BaseModel):
    role: Role
    content: str = Field(..., min_length=1, max_length=50_000)


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(..., min_length=1)
    use_rag: bool = True
    top_k: int | None = Field(default=None, ge=1, le=20)
    metadata: dict[str, Any] = Field(default_factory=dict)


class Citation(BaseModel):
    document_id: str
    title: str | None = None
    chunk_id: str | None = None
    score: float | None = None
    excerpt: str | None = None


class ChatResponse(BaseModel):
    answer: str
    citations: list[Citation] = Field(default_factory=list)
    model: str
    mocked: bool = False
    usage: dict[str, int] = Field(default_factory=dict)


class IngestDocument(BaseModel):
    document_id: str
    title: str
    content: str = Field(..., min_length=1)
    source_url: HttpUrl | None = None
    metadata: dict[str, Any] = Field(default_factory=dict)


class IngestRequest(BaseModel):
    documents: list[IngestDocument] = Field(..., min_length=1)
    collection: str | None = None


class IngestResponse(BaseModel):
    ingested: int
    chunks: int
    collection: str
    document_ids: list[str]


class RagQueryRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=8_000)
    top_k: int = Field(default=5, ge=1, le=20)
    collection: str | None = None
    filters: dict[str, Any] = Field(default_factory=dict)
    generate_answer: bool = True


class RagHit(BaseModel):
    document_id: str
    chunk_id: str
    score: float
    content: str
    metadata: dict[str, Any] = Field(default_factory=dict)


class RagQueryResponse(BaseModel):
    query: str
    hits: list[RagHit]
    answer: str | None = None
    mocked: bool = False


class AnalyticsQueryRequest(BaseModel):
    question: str = Field(..., min_length=3, max_length=4_000)
    modules: list[str] = Field(default_factory=lambda: ["crm", "analytics"])
    time_range: str | None = Field(default="last_90_days")
    include_sql_hint: bool = False


class AnalyticsInsight(BaseModel):
    title: str
    detail: str
    metric: str | None = None
    delta_pct: float | None = None
    confidence: float = Field(default=0.7, ge=0.0, le=1.0)


class AnalyticsQueryResponse(BaseModel):
    question: str
    summary: str
    insights: list[AnalyticsInsight]
    suggested_actions: list[str] = Field(default_factory=list)
    mocked: bool = False


class ReportGenerateRequest(BaseModel):
    report_type: str = Field(
        ...,
        examples=["executive_summary", "sales_weekly", "hr_headcount"],
    )
    title: str | None = None
    audience: str = "leadership"
    sections: list[str] = Field(default_factory=list)
    context: dict[str, Any] = Field(default_factory=dict)
    format: Literal["markdown", "html", "json"] = "markdown"


class ReportGenerateResponse(BaseModel):
    title: str
    report_type: str
    content: str
    format: str
    generated_at: datetime
    mocked: bool = False


class MeetingSummarizeRequest(BaseModel):
    title: str | None = None
    transcript: str = Field(..., min_length=20)
    attendees: list[str] = Field(default_factory=list)
    language: str = "en"


class MeetingSummarizeResponse(BaseModel):
    title: str
    summary: str
    key_points: list[str]
    action_items: list[str]
    decisions: list[str] = Field(default_factory=list)
    mocked: bool = False


class TutorAskRequest(BaseModel):
    course_id: str
    lesson_id: str | None = None
    question: str = Field(..., min_length=1, max_length=4_000)
    learner_level: Literal["beginner", "intermediate", "advanced"] = "intermediate"
    context: str | None = None


class TutorAskResponse(BaseModel):
    answer: str
    explanations: list[str] = Field(default_factory=list)
    practice_prompts: list[str] = Field(default_factory=list)
    mocked: bool = False


class WorkflowRunRequest(BaseModel):
    workflow: Literal["assistant", "analytics", "tutor", "report"] = "assistant"
    input: dict[str, Any] = Field(default_factory=dict)
    stream: bool = False


class WorkflowRunResponse(BaseModel):
    workflow: str
    status: Literal["completed", "failed", "partial"]
    steps: list[dict[str, Any]]
    result: dict[str, Any]
    mocked: bool = False


class EmbeddingRequest(BaseModel):
    texts: list[str] = Field(..., min_length=1, max_length=64)
    model: str | None = None


class EmbeddingResponse(BaseModel):
    embeddings: list[list[float]]
    model: str
    dimensions: int
    mocked: bool = False


class HealthResponse(BaseModel):
    status: Literal["ok", "degraded", "error"]
    service: str
    version: str
    environment: str


class ReadyResponse(BaseModel):
    status: Literal["ready", "not_ready"]
    checks: dict[str, bool]
    llm_available: bool
    vector_backend: str
