"""Vector store abstraction — Chroma, pgvector stub, and in-memory backends."""

from __future__ import annotations

import math
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any
from uuid import uuid4

from app.config import Settings, get_settings
from app.logging_config import get_logger
from app.services.embeddings import EmbeddingService, get_embedding_service

logger = get_logger(__name__)


@dataclass(slots=True)
class VectorRecord:
    id: str
    document_id: str
    content: str
    embedding: list[float]
    metadata: dict[str, Any] = field(default_factory=dict)


@dataclass(slots=True)
class VectorSearchHit:
    id: str
    document_id: str
    content: str
    score: float
    metadata: dict[str, Any]


def _cosine(a: list[float], b: list[float]) -> float:
    if not a or not b or len(a) != len(b):
        return 0.0
    dot = sum(x * y for x, y in zip(a, b, strict=True))
    na = math.sqrt(sum(x * x for x in a)) or 1.0
    nb = math.sqrt(sum(y * y for y in b)) or 1.0
    return dot / (na * nb)


class VectorStore(ABC):
    """Tenant-aware vector store interface."""

    @abstractmethod
    async def upsert(self, collection: str, records: list[VectorRecord]) -> int:
        raise NotImplementedError

    @abstractmethod
    async def similarity_search(
        self,
        collection: str,
        query_embedding: list[float],
        *,
        top_k: int = 5,
        filters: dict[str, Any] | None = None,
    ) -> list[VectorSearchHit]:
        raise NotImplementedError

    @abstractmethod
    async def health(self) -> bool:
        raise NotImplementedError


class InMemoryVectorStore(VectorStore):
    def __init__(self) -> None:
        self._collections: dict[str, dict[str, VectorRecord]] = {}

    async def upsert(self, collection: str, records: list[VectorRecord]) -> int:
        bucket = self._collections.setdefault(collection, {})
        for record in records:
            bucket[record.id] = record
        return len(records)

    async def similarity_search(
        self,
        collection: str,
        query_embedding: list[float],
        *,
        top_k: int = 5,
        filters: dict[str, Any] | None = None,
    ) -> list[VectorSearchHit]:
        bucket = self._collections.get(collection, {})
        hits: list[VectorSearchHit] = []
        for record in bucket.values():
            if filters:
                if any(record.metadata.get(k) != v for k, v in filters.items()):
                    continue
            score = _cosine(query_embedding, record.embedding)
            hits.append(
                VectorSearchHit(
                    id=record.id,
                    document_id=record.document_id,
                    content=record.content,
                    score=score,
                    metadata=record.metadata,
                )
            )
        hits.sort(key=lambda h: h.score, reverse=True)
        return hits[:top_k]

    async def health(self) -> bool:
        return True


class ChromaVectorStore(VectorStore):
    """Chroma-backed store. Falls back to in-memory if Chroma is unreachable."""

    def __init__(self, settings: Settings, embeddings: EmbeddingService) -> None:
        self.settings = settings
        self.embeddings = embeddings
        self._fallback = InMemoryVectorStore()
        self._client: Any | None = None

    def _get_client(self) -> Any | None:
        if self._client is not None:
            return self._client
        try:
            import chromadb

            self._client = chromadb.HttpClient(
                host=self.settings.chroma_host,
                port=self.settings.chroma_port,
            )
            return self._client
        except Exception as exc:  # noqa: BLE001
            logger.warning("chroma_unavailable", error=str(exc))
            return None

    async def upsert(self, collection: str, records: list[VectorRecord]) -> int:
        client = self._get_client()
        if client is None:
            return await self._fallback.upsert(collection, records)
        try:
            col = client.get_or_create_collection(name=collection)
            col.upsert(
                ids=[r.id for r in records],
                embeddings=[r.embedding for r in records],
                documents=[r.content for r in records],
                metadatas=[
                    {"document_id": r.document_id, **{k: str(v) for k, v in r.metadata.items()}}
                    for r in records
                ],
            )
            return len(records)
        except Exception as exc:  # noqa: BLE001
            logger.warning("chroma_upsert_failed", error=str(exc))
            return await self._fallback.upsert(collection, records)

    async def similarity_search(
        self,
        collection: str,
        query_embedding: list[float],
        *,
        top_k: int = 5,
        filters: dict[str, Any] | None = None,
    ) -> list[VectorSearchHit]:
        client = self._get_client()
        if client is None:
            return await self._fallback.similarity_search(
                collection, query_embedding, top_k=top_k, filters=filters
            )
        try:
            col = client.get_or_create_collection(name=collection)
            where = {k: str(v) for k, v in (filters or {}).items()} or None
            result = col.query(
                query_embeddings=[query_embedding],
                n_results=top_k,
                where=where,
            )
            hits: list[VectorSearchHit] = []
            ids = (result.get("ids") or [[]])[0]
            docs = (result.get("documents") or [[]])[0]
            metas = (result.get("metadatas") or [[]])[0]
            dists = (result.get("distances") or [[]])[0]
            for idx, doc_id in enumerate(ids):
                meta = metas[idx] if idx < len(metas) else {}
                dist = dists[idx] if idx < len(dists) else 1.0
                score = 1.0 / (1.0 + float(dist))
                hits.append(
                    VectorSearchHit(
                        id=str(doc_id),
                        document_id=str(meta.get("document_id", "")),
                        content=str(docs[idx] if idx < len(docs) else ""),
                        score=score,
                        metadata=dict(meta or {}),
                    )
                )
            return hits
        except Exception as exc:  # noqa: BLE001
            logger.warning("chroma_query_failed", error=str(exc))
            return await self._fallback.similarity_search(
                collection, query_embedding, top_k=top_k, filters=filters
            )

    async def health(self) -> bool:
        client = self._get_client()
        if client is None:
            return await self._fallback.health()
        try:
            client.heartbeat()
            return True
        except Exception:  # noqa: BLE001
            return False


class PgVectorStore(VectorStore):
    """
    pgvector interface stub.

    Production deployments should implement SQL against a `vector` column.
    Until configured, operations delegate to the in-memory store so the API
    contract remains stable.
    """

    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self._fallback = InMemoryVectorStore()
        if not settings.database_url:
            logger.info("pgvector_using_memory_fallback", reason="DATABASE_URL unset")

    async def upsert(self, collection: str, records: list[VectorRecord]) -> int:
        # Stub: persist via Prisma/API or raw asyncpg in a follow-up.
        return await self._fallback.upsert(collection, records)

    async def similarity_search(
        self,
        collection: str,
        query_embedding: list[float],
        *,
        top_k: int = 5,
        filters: dict[str, Any] | None = None,
    ) -> list[VectorSearchHit]:
        return await self._fallback.similarity_search(
            collection, query_embedding, top_k=top_k, filters=filters
        )

    async def health(self) -> bool:
        return bool(self.settings.database_url) or await self._fallback.health()


_store: VectorStore | None = None


def get_vector_store(
    settings: Settings | None = None,
    embeddings: EmbeddingService | None = None,
) -> VectorStore:
    global _store
    if _store is not None:
        return _store

    settings = settings or get_settings()
    embeddings = embeddings or get_embedding_service()
    backend = settings.vector_store_backend

    if backend == "chroma":
        _store = ChromaVectorStore(settings, embeddings)
    elif backend == "pgvector":
        _store = PgVectorStore(settings)
    else:
        _store = InMemoryVectorStore()

    logger.info("vector_store_initialized", backend=backend)
    return _store


def new_chunk_id() -> str:
    return f"chk_{uuid4().hex[:16]}"
