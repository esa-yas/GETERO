"""Health endpoint tests."""

from __future__ import annotations

import os

import pytest
from fastapi.testclient import TestClient

# Ensure auth bypass for unit tests before app import side-effects.
os.environ.setdefault("ENVIRONMENT", "test")
os.environ.setdefault("AI_AUTH_DISABLED", "true")
os.environ.setdefault("VECTOR_STORE_BACKEND", "memory")


@pytest.fixture()
def client(monkeypatch: pytest.MonkeyPatch) -> TestClient:
    monkeypatch.setenv("ENVIRONMENT", "test")
    monkeypatch.setenv("AI_AUTH_DISABLED", "true")
    monkeypatch.setenv("VECTOR_STORE_BACKEND", "memory")
    from app.config import get_settings

    get_settings.cache_clear()
    from app.main import create_app

    return TestClient(create_app())


def test_health_ok(client: TestClient) -> None:
    response = client.get("/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert "Getero" in payload["service"]
    assert payload["version"]


def test_ready_ok(client: TestClient) -> None:
    response = client.get("/ready")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ready"
    assert payload["checks"]["vector_store"] is True
    assert payload["vector_backend"] == "memory"
