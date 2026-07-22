"""Unit tests for offline hashing vectorizer and cosine similarity."""

from __future__ import annotations

import pytest

from app.services.embeddings_local import (
    HashingVectorizer,
    cosine_similarity,
    l2_normalize,
    most_similar,
    tokenize,
)


def test_tokenize_lowercases_alphanumeric() -> None:
    assert tokenize("Hello, World! 2024") == ["hello", "world", "2024"]


def test_vectorizer_produces_unit_length_when_normalized() -> None:
    vec = HashingVectorizer(n_features=64).transform_one("sales pipeline review")
    norm = sum(v * v for v in vec) ** 0.5
    assert norm == pytest.approx(1.0, abs=1e-6)


def test_identical_text_has_high_similarity() -> None:
    vec = HashingVectorizer(n_features=128)
    a = vec.transform_one("quarterly revenue forecast")
    b = vec.transform_one("quarterly revenue forecast")
    assert cosine_similarity(a, b) == pytest.approx(1.0, abs=1e-6)


def test_unrelated_text_has_lower_similarity() -> None:
    vec = HashingVectorizer(n_features=256)
    a = vec.transform_one("machine learning embeddings tutorial")
    b = vec.transform_one("employee leave policy handbook")
    assert cosine_similarity(a, b) < 0.5


def test_most_similar_ranks_relevant_doc_first() -> None:
    corpus = [
        "annual billing and invoice reconciliation",
        "new hire onboarding checklist",
        "sales pipeline velocity and win rates",
    ]
    hits = most_similar("pipeline win rate trends", corpus, top_k=2)
    assert hits[0][0] == 2
    assert hits[0][1] > hits[1][1]


def test_l2_normalize_zero_vector() -> None:
    assert l2_normalize([0.0, 0.0]) == [0.0, 0.0]


def test_fit_transform_batch() -> None:
    texts = ["alpha beta", "beta gamma", "delta epsilon"]
    vectors = HashingVectorizer(n_features=32).fit_transform(texts)
    assert len(vectors) == 3
    assert all(len(v) == 32 for v in vectors)
