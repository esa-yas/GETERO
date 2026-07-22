"""Analytics insight routes: forecasting, anomalies, churn, sentiment, NL parse."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.anomaly import detect_all
from app.services.churn import score_churn
from app.services.document_classifier import classify_document, suggest_chunk_size
from app.services.forecasting import (
    linear_regression_forecast,
    moving_average,
    seasonal_naive,
    summarize_series,
)
from app.services.meeting_summary import summarize_transcript
from app.services.nl_query import parse_analytics_question
from app.services.scoring import score_batch, score_lead, score_opportunity
from app.services.sentiment import batch_classify, classify_sentiment, summarize_batch

router = APIRouter(prefix="/v1/insights", tags=["insights"])


class SeriesRequest(BaseModel):
    series: list[float] = Field(..., min_length=2, max_length=10_000)
    horizon: int = Field(default=4, ge=1, le=52)
    window: int = Field(default=7, ge=2, le=90)
    season: int = Field(default=7, ge=2, le=90)


class ChurnRequest(BaseModel):
    days_since_login: int = 0
    support_tickets_30d: int = 0
    open_critical_tickets: int = 0
    nps: float | None = None
    health_score: float | None = None
    unpaid_invoices: int = 0
    days_past_due: int = 0
    seat_utilization: float | None = Field(default=None, ge=0, le=1)
    feature_adoption: float | None = Field(default=None, ge=0, le=1)
    contract_days_remaining: int | None = None
    sentiment_score: float | None = Field(default=None, ge=-1, le=1)


class TextRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=50_000)
    title: str | None = None


class BatchTextRequest(BaseModel):
    texts: list[str] = Field(..., min_length=1, max_length=200)


class TranscriptRequest(BaseModel):
    transcript: str = Field(..., min_length=20, max_length=200_000)
    title: str | None = None


class QuestionRequest(BaseModel):
    question: str = Field(..., min_length=3, max_length=4000)


class LeadScoreRequest(BaseModel):
    entity_id: str = Field(..., min_length=1, max_length=128)
    email_verified: bool = False
    company_size: int | None = Field(default=None, ge=1)
    industry_fit: float | None = Field(default=None, ge=0, le=1)
    website_visits_30d: int = Field(default=0, ge=0)
    content_downloads: int = Field(default=0, ge=0)
    demo_requested: bool = False
    replied_to_outreach: bool = False
    days_since_created: int = Field(default=0, ge=0)
    budget_declared: bool = False
    title_seniority: str | None = None


class OpportunityScoreRequest(BaseModel):
    entity_id: str = Field(..., min_length=1, max_length=128)
    amount: float = Field(default=0.0, ge=0)
    stage: str = "discovery"
    days_in_stage: int = Field(default=0, ge=0)
    close_date_days: int | None = Field(default=None, ge=0)
    champion_identified: bool = False
    economic_buyer_engaged: bool = False
    competitor_mentioned: bool = False
    next_step_scheduled: bool = False
    meetings_last_30d: int = Field(default=0, ge=0)
    discount_pct: float = Field(default=0.0, ge=0, le=100)
    product_fit_score: float | None = Field(default=None, ge=0, le=1)


class ScoreBatchRequest(BaseModel):
    entities: list[dict[str, Any]] = Field(..., min_length=1, max_length=200)


@router.post("/forecast")
async def forecast(body: SeriesRequest) -> dict[str, Any]:
    summary = summarize_series(body.series)
    linear = linear_regression_forecast(body.series, horizon=body.horizon)
    seasonal = seasonal_naive(body.series, season_length=body.season, horizon=body.horizon)
    try:
        sma = moving_average(body.series, body.window)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {
        "summary": summary,
        "linear_forecast": linear,
        "seasonal_naive_forecast": seasonal,
        "moving_average": sma,
    }


@router.post("/anomalies")
async def anomalies(body: SeriesRequest) -> dict[str, Any]:
    reports = detect_all(body.series, window=body.window)
    return {name: report.to_dict() for name, report in reports.items()}


@router.post("/churn")
async def churn(body: ChurnRequest) -> dict[str, Any]:
    result = score_churn(**body.model_dump())
    return result.to_dict()


@router.post("/sentiment")
async def sentiment(body: TextRequest) -> dict[str, Any]:
    return classify_sentiment(body.text).to_dict()


@router.post("/sentiment/batch")
async def sentiment_batch(body: BatchTextRequest) -> dict[str, Any]:
    results = batch_classify(body.texts)
    return {
        "results": [r.to_dict() for r in results],
        "summary": summarize_batch(results),
    }


@router.post("/meeting-summary")
async def meeting_summary(body: TranscriptRequest) -> dict[str, Any]:
    return summarize_transcript(body.transcript, title=body.title).to_dict()


@router.post("/classify-document")
async def classify_doc(body: TextRequest) -> dict[str, Any]:
    result = classify_document(body.text, title=body.title)
    payload = result.to_dict()
    payload["suggested_chunk_size"] = suggest_chunk_size(result.category)
    return payload


@router.post("/parse-question")
async def parse_question(body: QuestionRequest) -> dict[str, Any]:
    return parse_analytics_question(body.question).to_dict()


@router.post("/lead-score")
async def lead_score(body: LeadScoreRequest) -> dict[str, Any]:
    result = score_lead(**body.model_dump())
    return result.to_dict()


@router.post("/opportunity-score")
async def opportunity_score(body: OpportunityScoreRequest) -> dict[str, Any]:
    result = score_opportunity(**body.model_dump())
    return result.to_dict()


@router.post("/score-batch")
async def score_entities(body: ScoreBatchRequest) -> dict[str, Any]:
    results = score_batch([dict(row) for row in body.entities])
    return {"results": [r.to_dict() for r in results]}
