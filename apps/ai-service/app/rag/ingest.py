"""Document ingest + chunking for company knowledge RAG."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from langchain_text_splitters import RecursiveCharacterTextSplitter

from app.config import Settings, get_settings
from app.logging_config import get_logger
from app.models.schemas import IngestDocument
from app.rag.vectorstore import VectorRecord, VectorStore, get_vector_store, new_chunk_id
from app.services.embeddings import EmbeddingService, get_embedding_service

logger = get_logger(__name__)


@dataclass(slots=True)
class IngestResult:
    ingested: int
    chunks: int
    collection: str
    document_ids: list[str]


class DocumentIngestor:
    def __init__(
        self,
        settings: Settings | None = None,
        embeddings: EmbeddingService | None = None,
        store: VectorStore | None = None,
    ) -> None:
        self.settings = settings or get_settings()
        self.embeddings = embeddings or get_embedding_service()
        self.store = store or get_vector_store(self.settings, self.embeddings)
        self.splitter = RecursiveCharacterTextSplitter(
            chunk_size=self.settings.chunk_size,
            chunk_overlap=self.settings.chunk_overlap,
            separators=["\n\n", "\n", ". ", " ", ""],
        )

    def chunk_document(self, document: IngestDocument) -> list[str]:
        return self.splitter.split_text(document.content)

    async def ingest(
        self,
        documents: list[IngestDocument],
        *,
        collection: str,
        org_id: str,
    ) -> IngestResult:
        records: list[VectorRecord] = []
        doc_ids: list[str] = []

        for document in documents:
            doc_ids.append(document.document_id)
            chunks = self.chunk_document(document)
            if not chunks:
                continue
            embedded = await self.embeddings.embed(chunks)
            for idx, (chunk, vector) in enumerate(zip(chunks, embedded.embeddings, strict=True)):
                meta: dict[str, Any] = {
                    "title": document.title,
                    "org_id": org_id,
                    "chunk_index": idx,
                    **document.metadata,
                }
                if document.source_url:
                    meta["source_url"] = str(document.source_url)
                records.append(
                    VectorRecord(
                        id=new_chunk_id(),
                        document_id=document.document_id,
                        content=chunk,
                        embedding=vector,
                        metadata=meta,
                    )
                )

        written = await self.store.upsert(collection, records) if records else 0
        logger.info(
            "documents_ingested",
            org_id=org_id,
            collection=collection,
            documents=len(documents),
            chunks=written,
        )
        return IngestResult(
            ingested=len(documents),
            chunks=written,
            collection=collection,
            document_ids=doc_ids,
        )


def get_document_ingestor() -> DocumentIngestor:
    return DocumentIngestor()
