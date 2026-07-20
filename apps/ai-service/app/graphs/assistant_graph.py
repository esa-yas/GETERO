"""Assistant LangGraph-style state machine.

Uses LangGraph when available; otherwise runs an equivalent sequential
state machine so local development remains dependency-resilient.
"""

from __future__ import annotations

from typing import Any, TypedDict

from app.logging_config import get_logger
from app.rag.retriever import RagRetriever, get_rag_retriever
from app.services.llm import LLMService, get_llm_service

logger = get_logger(__name__)


class AssistantState(TypedDict, total=False):
    question: str
    collection: str
    org_id: str
    context: str
    citations: list[dict[str, Any]]
    answer: str
    mocked: bool
    steps: list[dict[str, Any]]
    error: str | None


class AssistantGraph:
    """Retrieve → reason → respond graph for company knowledge Q&A."""

    def __init__(
        self,
        retriever: RagRetriever | None = None,
        llm: LLMService | None = None,
    ) -> None:
        self.retriever = retriever or get_rag_retriever()
        self.llm = llm or get_llm_service()
        self._compiled = self._try_compile_langgraph()

    def _try_compile_langgraph(self) -> Any | None:
        try:
            from langgraph.graph import END, StateGraph

            graph: Any = StateGraph(AssistantState)
            graph.add_node("retrieve", self._node_retrieve)
            graph.add_node("reason", self._node_reason)
            graph.add_node("respond", self._node_respond)
            graph.set_entry_point("retrieve")
            graph.add_edge("retrieve", "reason")
            graph.add_edge("reason", "respond")
            graph.add_edge("respond", END)
            compiled = graph.compile()
            logger.info("assistant_graph_compiled", backend="langgraph")
            return compiled
        except Exception as exc:  # noqa: BLE001
            logger.info("assistant_graph_fallback", reason=str(exc))
            return None

    async def _node_retrieve(self, state: AssistantState) -> AssistantState:
        steps = list(state.get("steps") or [])
        retrieved = await self.retriever.retrieve(
            state["question"],
            collection=state["collection"],
            generate_answer=False,
        )
        citations = [
            {
                "document_id": h.document_id,
                "chunk_id": h.chunk_id,
                "score": h.score,
                "excerpt": h.content[:200],
            }
            for h in retrieved.hits
        ]
        context = "\n\n".join(h.content for h in retrieved.hits)
        steps.append({"name": "retrieve", "status": "ok", "hits": len(retrieved.hits)})
        return {
            **state,
            "context": context,
            "citations": citations,
            "mocked": bool(state.get("mocked")) or retrieved.mocked,
            "steps": steps,
        }

    async def _node_reason(self, state: AssistantState) -> AssistantState:
        steps = list(state.get("steps") or [])
        steps.append(
            {
                "name": "reason",
                "status": "ok",
                "note": "Plan answer grounded in retrieved context",
            }
        )
        return {**state, "steps": steps}

    async def _node_respond(self, state: AssistantState) -> AssistantState:
        steps = list(state.get("steps") or [])
        system = (
            "You are Getero Assistant. Answer using retrieved company knowledge. "
            "If context is empty, say you lack sufficient documents."
        )
        user = (
            f"Org: {state.get('org_id')}\n"
            f"Question: {state['question']}\n\n"
            f"Context:\n{state.get('context') or '(empty)'}"
        )
        result = await self.llm.complete(system=system, user=user)
        steps.append({"name": "respond", "status": "ok", "model": result.model})
        return {
            **state,
            "answer": result.content,
            "mocked": bool(state.get("mocked")) or result.mocked,
            "steps": steps,
        }

    async def invoke(
        self,
        *,
        question: str,
        collection: str,
        org_id: str,
    ) -> dict[str, Any]:
        initial: AssistantState = {
            "question": question,
            "collection": collection,
            "org_id": org_id,
            "steps": [],
            "mocked": False,
            "citations": [],
            "context": "",
            "answer": "",
            "error": None,
        }

        if self._compiled is not None:
            final_state: AssistantState = await self._compiled.ainvoke(initial)
        else:
            state = await self._node_retrieve(initial)
            state = await self._node_reason(state)
            final_state = await self._node_respond(state)

        return {
            "steps": list(final_state.get("steps") or []),
            "mocked": bool(final_state.get("mocked")),
            "result": {
                "answer": final_state.get("answer", ""),
                "citations": final_state.get("citations") or [],
                "org_id": org_id,
            },
        }


def get_assistant_graph() -> AssistantGraph:
    return AssistantGraph()
