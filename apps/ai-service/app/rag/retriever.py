"""RAG retriever — embed query, search vectors, optional answer synthesis."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from app.config import Settings, get_settings
from app.logging_config import get_logger
from app.models.schemas import RagHit
from app.rag.vectorstore import VectorStore, get_vector_store
from app.services.embeddings import EmbeddingService, get_embedding_service
from app.services.llm import LLMService, get_llm_service

logger = get_logger(__name__)


@dataclass(slots=True)
class RetrieveResult:
    hits: list[RagHit]
    answer: str | None
    mocked: bool


class RagRetriever:
    def __init__(
        self,
        settings: Settings | None = None,
        embeddings: EmbeddingService | None = None,
        store: VectorStore | None = None,
        llm: LLMService | None = None,
    ) -> None:
        self.settings = settings or get_settings()
        self.embeddings = embeddings or get_embedding_service()
        self.store = store or get_vector_store(self.settings, self.embeddings)
        self.llm = llm or get_llm_service()

    async def retrieve(
        self,
        query: str,
        *,
        collection: str,
        top_k: int | None = None,
        filters: dict[str, Any] | None = None,
        generate_answer: bool = True,
    ) -> RetrieveResult:
        k = top_k or self.settings.rag_top_k
        embedded = await self.embeddings.embed([query])
        query_vec = embedded.embeddings[0]
        raw_hits = await self.store.similarity_search(
            collection,
            query_vec,
            top_k=k,
            filters=filters,
        )
        hits = [
            RagHit(
                document_id=h.document_id,
                chunk_id=h.id,
                score=h.score,
                content=h.content,
                metadata=h.metadata,
            )
            for h in raw_hits
        ]

        answer: str | None = None
        mocked = embedded.mocked
        if generate_answer:
            context = "\n\n".join(
                f"[{i + 1}] (doc={h.document_id}, score={h.score:.3f})\n{h.content}"
                for i, h in enumerate(hits)
            ) or "No retrieved context."
            system = (
                "You are the Getero company knowledge assistant. "
                "Answer using only the provided context. If insufficient, say so clearly."
            )
            user = f"Question: {query}\n\nContext:\n{context}"
            result = await self.llm.complete(system=system, user=user)
            answer = result.content
            mocked = mocked or result.mocked

        logger.info("rag_retrieve", collection=collection, hits=len(hits), mocked=mocked)
        return RetrieveResult(hits=hits, answer=answer, mocked=mocked)


def get_rag_retriever() -> RagRetriever:
    return RagRetriever()
