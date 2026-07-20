# ADR-0006: AI as a Separate Microservice

- **Status:** Accepted  
- **Date:** 2023-04-10 (simulated Year 3)  

## Context

AI workloads (embeddings, RAG, long LLM calls, LangGraph) differ in runtime, dependencies, scaling, and failure modes from the Fastify OLTP API. Embedding Python ML stacks inside Node is awkward.

## Decision

Extract **`apps/ai-service`** as a **Python FastAPI** microservice:

- LangChain / LangGraph for agents and graphs  
- Independent horizontal scale and deploy cadence  
- API remains the system of record and auth issuer; AI validates JWTs  
- Mock LLM mode when keys are absent (local/CI)

## Consequences

**Positive**

- Language fit for AI ecosystem  
- Isolates heavy dependencies and CPU/GPU concerns  
- Clear contract via HTTP/OpenAPI  

**Negative**

- Network hop and operational overhead  
- Duplicate auth validation logic (kept thin and aligned)  
- Local dev needs another process/container  
