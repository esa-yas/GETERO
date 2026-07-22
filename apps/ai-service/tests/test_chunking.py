"""Unit tests for RAG text chunking utilities and document chunker."""

from __future__ import annotations

import pytest

from app.models.schemas import IngestDocument
from app.rag.chunker import DocumentChunker
from app.services.text_chunking import (
    ChunkStrategy,
    ChunkingConfig,
    chunk_text,
    estimate_tokens,
    merge_small_chunks,
    split_sections,
    summarize_chunks,
)


SAMPLE_DOC = """# Expense Policy

Employees must submit receipts for purchases over $50.

## Travel

All travel must be approved by a manager before booking.
International travel requires VP approval.

## Equipment

Laptops are refreshed every three years. Request via IT portal.
"""


def test_estimate_tokens_nonempty() -> None:
    assert estimate_tokens("hello world") >= 1
    assert estimate_tokens("") == 0


def test_split_sections_finds_headings() -> None:
    sections = split_sections(SAMPLE_DOC)
    titles = [t for t, _ in sections if t]
    assert any("Travel" in (t or "") for t in titles)


def test_chunk_text_section_strategy() -> None:
    chunks = chunk_text(
        SAMPLE_DOC,
        config=ChunkingConfig(
            chunk_size=200,
            chunk_overlap=40,
            strategy=ChunkStrategy.SECTION,
            min_chunk_chars=20,
        ),
    )
    assert len(chunks) >= 2
    assert all(c.token_estimate > 0 for c in chunks)
    stats = summarize_chunks(chunks)
    assert stats["count"] == len(chunks)
    assert stats["total_tokens"] > 0


def test_overlap_produces_multiple_chunks() -> None:
    long_text = "Paragraph one.\n\n" + ("Word " * 400)
    chunks = chunk_text(
        long_text,
        config=ChunkingConfig(chunk_size=100, chunk_overlap=20, strategy=ChunkStrategy.FIXED),
    )
    assert len(chunks) >= 2
    # Overlap means later chunks should not start after the previous end without gap handling
    assert chunks[0].char_start < chunks[1].char_start


def test_merge_small_chunks() -> None:
    tiny = chunk_text(
        "A\n\nB\n\nC",
        config=ChunkingConfig(
            chunk_size=50,
            chunk_overlap=0,
            strategy=ChunkStrategy.PARAGRAPH,
            min_chunk_chars=1,
        ),
    )
    merged = merge_small_chunks(tiny, min_tokens=100, max_tokens=500)
    assert len(merged) <= len(tiny)


def test_chunking_config_validation() -> None:
    with pytest.raises(ValueError):
        ChunkingConfig(chunk_size=100, chunk_overlap=100)


def test_document_chunker_ingest_shape() -> None:
    chunker = DocumentChunker()
    doc = IngestDocument(
        document_id="doc_1",
        title="Policy",
        content=SAMPLE_DOC,
    )
    result = chunker.chunk_document(doc)
    assert result.document_id == "doc_1"
    assert result.texts
    assert result.stats["count"] == len(result.chunks)
    payload = result.to_dict()
    assert payload["chunks"][0]["content"]
