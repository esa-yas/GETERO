"""RAG ingest/query tests with in-memory vector store."""

from __future__ import annotations

import os

import pytest
from fastapi.testclient import TestClient

os.environ.setdefault("ENVIRONMENT", "test")
os.environ.setdefault("AI_AUTH_DISABLED", "true")
os.environ.setdefault("VECTOR_STORE_BACKEND", "memory")


@pytest.fixture()
def client(monkeypatch: pytest.MonkeyPatch) -> TestClient:
    monkeypatch.setenv("ENVIRONMENT", "test")
    monkeypatch.setenv("AI_AUTH_DISABLED", "true")
    monkeypatch.setenv("VECTOR_STORE_BACKEND", "memory")
    from app.config import get_settings
    from app.rag import vectorstore as vs

    get_settings.cache_clear()
    vs._store = None  # reset singleton between tests
    from app.main import create_app

    return TestClient(create_app())


def test_ingest_and_query(client: TestClient) -> None:
    headers = {"X-Tenant-Id": "org_test"}
    ingest = client.post(
        "/v1/rag/ingest",
        headers=headers,
        json={
            "documents": [
                {
                    "document_id": "doc_policy_1",
                    "title": "Expense Policy",
                    "content": (
                        "Getero expense policy requires receipts for purchases over $50. "
                        "Travel must be approved by a manager before booking."
                    ),
                }
            ]
        },
    )
    assert ingest.status_code == 200, ingest.text
    body = ingest.json()
    assert body["ingested"] == 1
    assert body["chunks"] >= 1
    assert "org_test" in body["collection"]

    query = client.post(
        "/v1/rag/query",
        headers=headers,
        json={"query": "Do I need receipts for expenses?", "top_k": 3},
    )
    assert query.status_code == 200, query.text
    result = query.json()
    assert result["query"]
    assert isinstance(result["hits"], list)
    assert result["answer"]
    assert result["mocked"] is True


def test_chat_endpoint(client: TestClient) -> None:
    response = client.post(
        "/v1/chat",
        headers={"X-Tenant-Id": "org_test"},
        json={
            "messages": [{"role": "user", "content": "What is Getero?"}],
            "use_rag": False,
        },
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["answer"]
    assert payload["mocked"] is True


def test_analytics_query(client: TestClient) -> None:
    response = client.post(
        "/v1/analytics/query",
        headers={"X-Tenant-Id": "org_test"},
        json={"question": "Why did sales decrease?"},
    )
    assert response.status_code == 200
    payload = response.json()
    assert "sales" in payload["question"].lower()
    assert payload["insights"]
    assert payload["suggested_actions"]
