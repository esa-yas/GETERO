# ADR-0010: Vector Database Choice

- **Status:** Accepted  
- **Date:** 2023-05-02 (simulated Year 3)  

## Context

Company knowledge RAG needs approximate nearest-neighbor search over embeddings with tenant isolation. Candidates: Chroma, pgvector, Pinecone, Weaviate, Qdrant.

## Decision

- **Default local/dev:** **Chroma** (simple HTTP client, docker-compose friendly).  
- **Production option:** **pgvector** on PostgreSQL for fewer moving parts when ops prefer one database.  
- Abstract behind `VectorStore` interface in `apps/ai-service` with `memory` backend for tests.  
- Always **tenant-scoped collections** / filters.

Managed SaaS vector DBs remain optional later; not required for the educational platform core.

## Consequences

**Positive**

- Fast local onboarding  
- Swappable backends via interface  
- pgvector path reuses existing Postgres ops skill  

**Negative**

- Two backends to document and test  
- Chroma operational maturity vs managed Postgres trade-offs  
- Large corpora may need dedicated ANN infra later  
