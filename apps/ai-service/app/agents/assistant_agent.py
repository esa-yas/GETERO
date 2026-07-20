"""Company knowledge RAG assistant agent."""

from __future__ import annotations

from app.logging_config import get_logger
from app.models.schemas import ChatMessage, ChatResponse, Citation, Role
from app.rag.retriever import RagRetriever, get_rag_retriever
from app.services.llm import LLMService, get_llm_service

logger = get_logger(__name__)


class AssistantAgent:
    """Answers tenant questions with optional RAG grounding."""

    def __init__(
        self,
        llm: LLMService | None = None,
        retriever: RagRetriever | None = None,
    ) -> None:
        self.llm = llm or get_llm_service()
        self.retriever = retriever or get_rag_retriever()

    async def run(
        self,
        messages: list[ChatMessage],
        *,
        collection: str,
        use_rag: bool = True,
        top_k: int | None = None,
    ) -> ChatResponse:
        user_turns = [m.content for m in messages if m.role == Role.USER]
        question = user_turns[-1] if user_turns else messages[-1].content

        citations: list[Citation] = []
        mocked = False
        context_block = ""

        if use_rag:
            retrieved = await self.retriever.retrieve(
                question,
                collection=collection,
                top_k=top_k,
                generate_answer=False,
            )
            mocked = retrieved.mocked
            for hit in retrieved.hits:
                citations.append(
                    Citation(
                        document_id=hit.document_id,
                        title=str(hit.metadata.get("title")) if hit.metadata.get("title") else None,
                        chunk_id=hit.chunk_id,
                        score=hit.score,
                        excerpt=hit.content[:280],
                    )
                )
            context_block = "\n\n".join(h.content for h in retrieved.hits)

        history = "\n".join(f"{m.role.value}: {m.content}" for m in messages[-8:])
        system = (
            "You are Getero Assistant, an enterprise AI for company knowledge. "
            "Be concise, actionable, and cite retrieved knowledge when available."
        )
        user = (
            f"Conversation:\n{history}\n\n"
            f"Retrieved knowledge:\n{context_block or '(none)'}\n\n"
            f"Answer the latest user question."
        )
        result = await self.llm.complete(system=system, user=user)
        mocked = mocked or result.mocked

        logger.info("assistant_agent_complete", citations=len(citations), mocked=mocked)
        return ChatResponse(
            answer=result.content,
            citations=citations,
            model=result.model,
            mocked=mocked,
            usage=result.usage,
        )


def get_assistant_agent() -> AssistantAgent:
    return AssistantAgent()
