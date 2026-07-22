"""Unit tests for fuzzy record deduplication."""

from __future__ import annotations

from app.services.dedupe import (
    MatchStrength,
    compare_records,
    find_duplicates,
    jaro_winkler,
    ratio_similarity,
)


def test_exact_email_match() -> None:
    match = compare_records(
        {"id": "1", "email": "jane@acme.com", "name": "Jane Doe"},
        {"id": "2", "email": "jane@acme.com", "name": "Jane D."},
    )
    assert match.score >= 0.85
    assert match.strength in {MatchStrength.EXACT, MatchStrength.STRONG}
    assert match.merge_recommended


def test_similar_names_different_emails() -> None:
    match = compare_records(
        {"id": "1", "email": "a@x.com", "name": "Marcus Li"},
        {"id": "2", "email": "b@y.com", "name": "Marcus Lee"},
    )
    assert 0.3 < match.score < 0.9


def test_find_duplicates_clusters() -> None:
    records = [
        {"id": "1", "email": "sam@corp.com", "name": "Sam Okonkwo", "phone": "5551112222"},
        {"id": "2", "email": "sam@corp.com", "name": "Sam Okonkwo", "phone": "5551112222"},
        {"id": "3", "email": "other@corp.com", "name": "Priya Shah", "phone": "5559998888"},
    ]
    result = find_duplicates(records, threshold=0.85)
    assert result.matches
    assert any(len(c.record_ids) >= 2 for c in result.clusters)


def test_no_match_different_records() -> None:
    match = compare_records(
        {"id": "1", "email": "a@x.com", "name": "Alice"},
        {"id": "2", "email": "b@y.com", "name": "Bob"},
    )
    assert match.score < 0.7


def test_jaro_winkler_identical() -> None:
    assert jaro_winkler("Marcus Li", "Marcus Li") == 1.0


def test_ratio_similarity() -> None:
    assert ratio_similarity("hello", "hello") == 1.0
    assert ratio_similarity("", "") == 1.0


def test_to_dict() -> None:
    result = find_duplicates(
        [
            {"id": "a", "email": "x@y.com", "name": "Test User"},
            {"id": "b", "email": "x@y.com", "name": "Test User"},
        ],
        threshold=0.8,
    )
    payload = result.to_dict()
    assert "matches" in payload
    assert "clusters" in payload
