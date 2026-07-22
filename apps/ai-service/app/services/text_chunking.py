"""RAG text chunking utilities — overlap windows, token estimates, section-aware splits."""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from enum import Enum
from typing import Any, Sequence

# Rough heuristic: ~4 characters per token for English prose (OpenAI-style estimate).
_CHARS_PER_TOKEN = 4


class ChunkStrategy(str, Enum):
    FIXED = "fixed"
    SECTION = "section"
    PARAGRAPH = "paragraph"


@dataclass(slots=True)
class TextChunk:
    """A single chunk ready for embedding or storage."""

    index: int
    content: str
    token_estimate: int
    char_start: int
    char_end: int
    section_title: str | None = None
    metadata: dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> dict[str, Any]:
        return {
            "index": self.index,
            "content": self.content,
            "token_estimate": self.token_estimate,
            "char_start": self.char_start,
            "char_end": self.char_end,
            "section_title": self.section_title,
            "metadata": self.metadata,
        }


@dataclass(slots=True)
class ChunkingConfig:
    """Parameters controlling how documents are split."""

    chunk_size: int = 800
    chunk_overlap: int = 120
    strategy: ChunkStrategy = ChunkStrategy.SECTION
    min_chunk_chars: int = 80
    max_chunk_chars: int | None = None

    def __post_init__(self) -> None:
        if self.chunk_overlap >= self.chunk_size:
            msg = "chunk_overlap must be smaller than chunk_size"
            raise ValueError(msg)
        if self.min_chunk_chars < 1:
            raise ValueError("min_chunk_chars must be positive")


_SECTION_HEADING = re.compile(
    r"^(?:#{1,6}\s+(.+)|([A-Z][A-Z0-9 \-/&]{3,})\s*$|(\d+(?:\.\d+)*\.?\s+[A-Z].+))$",
    re.MULTILINE,
)


def estimate_tokens(text: str) -> int:
    """Estimate token count without calling an external tokenizer."""
    stripped = text.strip()
    if not stripped:
        return 0
    # Word count tends to track tokens; blend with char heuristic for punctuation-heavy text.
    words = len(re.findall(r"\S+", stripped))
    char_based = max(1, len(stripped) // _CHARS_PER_TOKEN)
    return max(1, int((words + char_based) / 2))


def chars_for_tokens(tokens: int) -> int:
    return max(1, tokens * _CHARS_PER_TOKEN)


def split_sections(text: str) -> list[tuple[str | None, str]]:
    """Split text into (section_title, body) pairs using heading heuristics."""
    matches = list(_SECTION_HEADING.finditer(text))
    if not matches:
        return [(None, text.strip())]

    sections: list[tuple[str | None, str]] = []
    for idx, match in enumerate(matches):
        title = next(g for g in match.groups() if g)
        title = re.sub(r"\s+", " ", title.strip())
        start = match.end()
        end = matches[idx + 1].start() if idx + 1 < len(matches) else len(text)
        body = text[start:end].strip()
        if body:
            sections.append((title, body))
    return sections or [(None, text.strip())]


def _split_fixed_windows(
    text: str,
    *,
    config: ChunkingConfig,
    section_title: str | None = None,
    base_offset: int = 0,
) -> list[tuple[str, int, int]]:
    """Return (content, start, end) tuples using sliding character windows."""
    max_chars = config.max_chunk_chars or chars_for_tokens(config.chunk_size)
    overlap = chars_for_tokens(config.chunk_overlap)
    step = max(1, max_chars - overlap)
    windows: list[tuple[str, int, int]] = []
    pos = 0
    length = len(text)

    while pos < length:
        end = min(length, pos + max_chars)
        slice_text = text[pos:end]

        # Prefer breaking on paragraph or sentence boundaries near the end.
        if end < length:
            for sep in ("\n\n", "\n", ". ", " "):
                break_at = slice_text.rfind(sep)
                if break_at >= config.min_chunk_chars:
                    end = pos + break_at + len(sep)
                    slice_text = text[pos:end]
                    break

        cleaned = slice_text.strip()
        if len(cleaned) >= config.min_chunk_chars:
            windows.append((cleaned, base_offset + pos, base_offset + end))
        if end >= length:
            break
        pos += step

    return windows


def chunk_text(
    text: str,
    *,
    config: ChunkingConfig | None = None,
    metadata: dict[str, Any] | None = None,
) -> list[TextChunk]:
    """Split document text into embedding-ready chunks."""
    cfg = config or ChunkingConfig()
    base_meta = dict(metadata or {})
    stripped = text.strip()
    if not stripped:
        return []

    raw_windows: list[tuple[str, int, int, str | None]] = []

    if cfg.strategy == ChunkStrategy.PARAGRAPH:
        paragraphs = [p.strip() for p in re.split(r"\n\s*\n", stripped) if p.strip()]
        offset = 0
        for para in paragraphs:
            start = text.find(para, offset)
            if start < 0:
                start = offset
            end = start + len(para)
            raw_windows.append((para, start, end, None))
            offset = end
    elif cfg.strategy == ChunkStrategy.SECTION:
        cursor = 0
        for title, body in split_sections(stripped):
            section_start = text.find(body, cursor)
            if section_start < 0:
                section_start = cursor
            for content, rel_start, rel_end in _split_fixed_windows(
                body,
                config=cfg,
                section_title=title,
                base_offset=section_start,
            ):
                raw_windows.append((content, rel_start, rel_end, title))
            cursor = section_start + len(body)
    else:
        for content, start, end in _split_fixed_windows(stripped, config=cfg):
            raw_windows.append((content, start, end, None))

    chunks: list[TextChunk] = []
    for idx, (content, start, end, title) in enumerate(raw_windows):
        chunk_meta = {**base_meta}
        if title:
            chunk_meta["section_title"] = title
        chunks.append(
            TextChunk(
                index=idx,
                content=content,
                token_estimate=estimate_tokens(content),
                char_start=start,
                char_end=end,
                section_title=title,
                metadata=chunk_meta,
            )
        )
    return chunks


def merge_small_chunks(
    chunks: Sequence[TextChunk],
    *,
    min_tokens: int = 40,
    max_tokens: int = 900,
) -> list[TextChunk]:
    """Merge adjacent undersized chunks without exceeding max_tokens."""
    if not chunks:
        return []

    merged: list[TextChunk] = []
    buffer: TextChunk | None = None

    for chunk in chunks:
        if buffer is None:
            buffer = chunk
            continue

        combined_tokens = buffer.token_estimate + chunk.token_estimate
        if buffer.token_estimate < min_tokens and combined_tokens <= max_tokens:
            new_content = buffer.content.rstrip() + "\n\n" + chunk.content.lstrip()
            buffer = TextChunk(
                index=buffer.index,
                content=new_content,
                token_estimate=estimate_tokens(new_content),
                char_start=buffer.char_start,
                char_end=chunk.char_end,
                section_title=buffer.section_title or chunk.section_title,
                metadata={**buffer.metadata, **chunk.metadata},
            )
        else:
            merged.append(buffer)
            buffer = chunk

    if buffer is not None:
        merged.append(buffer)

    for idx, chunk in enumerate(merged):
        chunk.index = idx
    return merged


def summarize_chunks(chunks: Sequence[TextChunk]) -> dict[str, Any]:
    """Aggregate stats useful for ingest logging and tests."""
    if not chunks:
        return {"count": 0, "total_tokens": 0, "avg_tokens": 0.0, "sections": []}
    tokens = [c.token_estimate for c in chunks]
    sections = sorted({c.section_title for c in chunks if c.section_title})
    return {
        "count": len(chunks),
        "total_tokens": sum(tokens),
        "avg_tokens": round(sum(tokens) / len(tokens), 2),
        "min_tokens": min(tokens),
        "max_tokens": max(tokens),
        "sections": sections,
    }
