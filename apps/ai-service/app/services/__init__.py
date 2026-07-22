"""Services package — LLM, embeddings, company data, and analytics engines."""

from app.services.anomaly import detect_all, iqr_detect, zscore_detect
from app.services.churn import score_churn
from app.services.document_classifier import classify_document
from app.services.forecasting import linear_regression_forecast, summarize_series
from app.services.meeting_summary import summarize_transcript
from app.services.nl_query import parse_analytics_question
from app.services.sentiment import classify_sentiment

__all__ = [
    "classify_document",
    "classify_sentiment",
    "detect_all",
    "iqr_detect",
    "linear_regression_forecast",
    "parse_analytics_question",
    "score_churn",
    "summarize_series",
    "summarize_transcript",
    "zscore_detect",
]
