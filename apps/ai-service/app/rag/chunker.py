"""Document chunker for RAG ingest — wraps text_chunking utilities."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from app.config import Settings, get_settings
from app.logging_config import get_logger
from app.models.schemas import IngestDocument
from app.services.text_chunking import (
    ChunkingConfig,
    ChunkStrategy,
    TextChunk,
    chunk_text,
    merge_small_chunks,
    summarize_chunks,
)

logger = get_logger(__name__)


@dataclass(slots=True)
class DocumentChunks:
    """Chunked representation of a single ingest document."""

    document_id: str
    title: str
    chunks: list[TextChunk]
    stats: dict[str, Any]

    @property
    def texts(self) -> list[str]:
        return [c.content for c in self.chunks]

    def to_dict(self) -> dict[str, Any]:
        return {
            "document_id": self.document_id,
            "title": self.title,
            "stats": self.stats,
            "chunks": [c.to_dict() for c in self.chunks],
        }


class DocumentChunker:
    """Section-aware document chunking for vector ingest pipelines."""

    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()

    def config_for(
        self,
        *,
        strategy: ChunkStrategy = ChunkStrategy.SECTION,
        chunk_size: int | None = None,
        chunk_overlap: int | None = None,
    ) -> ChunkingConfig:
        return ChunkingConfig(
            chunk_size=chunk_size or self.settings.chunk_size,
            chunk_overlap=chunk_overlap or self.settings.chunk_overlap,
            strategy=strategy,
        )

    def chunk_document(
        self,
        document: IngestDocument,
        *,
        strategy: ChunkStrategy = ChunkStrategy.SECTION,
        merge_small: bool = True,
        chunk_size: int | None = None,
        chunk_overlap: int | None = None,
    ) -> DocumentChunks:
        cfg = self.config_for(
            strategy=strategy,
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap,
        )
        metadata: dict[str, Any] = {
            "document_id": document.document_id,
            "title": document.title,
            **document.metadata,
        }
        if document.source_url:
            metadata["source_url"] = str(document.source_url)

        chunks = chunk_text(document.content, config=cfg, metadata=metadata)
        if merge_small:
            chunks = merge_small_chunks(chunks)

        stats = summarize_chunks(chunks)
        logger.debug(
            "document_chunked",
            document_id=document.document_id,
            chunks=stats["count"],
            strategy=strategy.value,
        )
        return DocumentChunks(
            document_id=document.document_id,
            title=document.title,
            chunks=chunks,
            stats=stats,
        )

    def chunk_documents(
        self,
        documents: list[IngestDocument],
        **kwargs: Any,
    ) -> list[DocumentChunks]:
        return [self.chunk_document(doc, **kwargs) for doc in documents]


def get_document_chunker() -> DocumentChunker:
    return DocumentChunker()
