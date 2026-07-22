"""Unit tests for regex-based entity extraction."""

from __future__ import annotations

from app.services.entity_extraction import (
    EntityType,
    extract_batch,
    extract_entities,
    summarize_extractions,
)


SAMPLE_NOTE = """
Hi team — follow up with Jane Doe at Acme Corporation Inc. regarding the $125,000
annual contract. She can be reached at jane.doe@acme.com or +1 (415) 555-0192.
Target close date: July 15, 2026. Reference: https://acme.com/enterprise
Also CC sales@northwind-labs.com for the €45k pilot discussed on 2026-06-01.
"""


def test_extracts_email_phone_money_date() -> None:
    result = extract_entities(SAMPLE_NOTE)
    types = {e.type for e in result.entities}
    assert EntityType.EMAIL in types
    assert EntityType.PHONE in types
    assert EntityType.MONEY in types
    assert EntityType.DATE in types
    assert EntityType.URL in types


def test_email_normalized_lowercase() -> None:
    result = extract_entities("Contact us@Example.COM for details.")
    emails = result.filter_type(EntityType.EMAIL)
    assert len(emails) >= 1
    assert emails[0].normalized == "us@example.com"


def test_company_extraction() -> None:
    result = extract_entities("Signed with Acme Corporation Inc. last quarter.")
    companies = result.filter_type(EntityType.COMPANY)
    assert any("Acme" in c.text for c in companies)


def test_money_metadata() -> None:
    result = extract_entities("Deal value $125,000 over 3 years.")
    money = result.filter_type(EntityType.MONEY)
    assert money
    assert money[0].metadata.get("amount") == 125_000.0


def test_dedupes_overlapping_spans() -> None:
    text = "Email: test@example.com"
    result = extract_entities(text)
    assert len(result.filter_type(EntityType.EMAIL)) == 1


def test_empty_text() -> None:
    result = extract_entities("")
    assert result.text_length == 0
    assert result.entities == []


def test_batch_and_summary() -> None:
    batch = extract_batch(["a@b.com", "c@d.com and $500"])
    summary = summarize_extractions(batch)
    assert summary["document_count"] == 2
    assert len(summary["unique_emails"]) == 2


def test_to_dict_shape() -> None:
    result = extract_entities("Call 555-123-4567")
    payload = result.to_dict()
    assert "entities" in payload
    assert "by_type" in payload
