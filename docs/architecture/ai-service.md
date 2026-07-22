# AI Service Architecture

The Getero AI service (`apps/ai-service`) is a **Python FastAPI** microservice responsible for LLM workloads, retrieval-augmented generation (RAG), LangGraph agents, and natural-language analytics. It runs as a separate container from the Node API (see [ADR-0006](../adr/ADR-0006-ai-separate-microservice.md)).

---

## Responsibilities

| Capability | Description |
|------------|-------------|
| **Chat & RAG** | Answer questions using tenant knowledge documents |
| **Document ingest** | Chunk, embed, and index uploaded content |
| **NL analytics** | Translate questions into metric queries + narrative insights |
| **Agents** | Specialized flows — meeting summary, churn, sentiment, tutor |
| **Reports** | Long-form AI-generated business reports |
| **Workflows** | LangGraph-orchestrated multi-step automations |

The API remains the **system of record** for business data, auth issuance, and audit. The AI service reads context via JWT-scoped API calls or pre-fetched payloads.

---

## Service Boundaries

```mermaid
flowchart LR
  subgraph Clients
    WEB[Web / Mobile]
  end

  subgraph API["apps/api"]
    GATE[AI Gateway / Proxy]
    AUTH[JWT Issuer]
  end

  subgraph AI["apps/ai-service"]
    ROUTES[HTTP Routes]
    MW[Auth Middleware]
    AGENTS[Agents]
    GRAPHS[LangGraph]
    RAG[RAG Pipeline]
    SVC[LLM / Embeddings]
  end

  WEB --> GATE
  GATE --> ROUTES
  AUTH -.->|same secret / JWKS| MW
  ROUTES --> MW --> AGENTS
  AGENTS --> GRAPHS
  AGENTS --> RAG
  RAG --> SVC
  AGENTS --> SVC
```

**What stays in the API:**

- User/org authentication and RBAC  
- CRUD for `KnowledgeDocument`, `AiConversation`, `WorkflowDefinition`  
- Billing metering for AI token usage  
- Audit events for admin actions on AI resources  

**What stays in AI service:**

- Token streaming, prompt assembly, tool execution  
- Vector retrieval and reranking  
- LangGraph state machines  
- Provider-specific SDK calls (OpenAI, etc.)  

---

## Authentication & Tenancy

Every AI route validates the same JWT the API issues:

1. Extract bearer token from `Authorization` header  
2. Verify signature with `JWT_SECRET` or JWKS  
3. Require `orgId` (and optionally `sub`) in claims  
4. Scope vector collections and DB queries to that org  

Collection naming convention: `getero_knowledge__{organizationId}`.

Cross-tenant retrieval is a **SEV1** security incident — middleware must reject mismatched org headers vs JWT claims.

---

## RAG Pipeline

```mermaid
sequenceDiagram
  participant Client
  participant API
  participant AI
  participant Vector
  participant LLM

  Client->>API: POST /ai/chat (useRag=true)
  API->>AI: Forward JWT + messages
  AI->>Vector: Similarity search (topK)
  Vector-->>AI: Chunks + metadata
  AI->>LLM: System prompt + context + user message
  LLM-->>AI: Completion (+ optional citations)
  AI-->>API: Response + sources
  API-->>Client: JSON / SSE stream
```

### Ingest flow

1. API creates `KnowledgeDocument` row (`status: PENDING`)  
2. AI service receives ingest job with document id + raw content  
3. **Chunker** splits text (see `app/rag/chunker.py`)  
4. **Embeddings** service vectorizes chunks  
5. Chunks upserted to vector store; `DocumentChunk` rows persisted  
6. Document status → `READY` or `FAILED`  

Chunk metadata includes `documentId`, `chunkIndex`, and optional section titles for citation UI.

---

## Agents & Graphs

Located under `apps/ai-service/app/agents/` and `app/graphs/`:

| Agent | Purpose |
|-------|---------|
| **Assistant** | General enterprise Q&A with optional RAG |
| **Analytics** | NL questions over CRM/HR/project metrics |
| **Tutor** | Course-aware explanations and practice |
| **Meeting** | Summarize transcripts, extract action items |
| **Churn** | Score at-risk customers from activity signals |
| **Sentiment** | Classify feedback and support threads |

LangGraph graphs (`analytics_graph.py`, assistant graph) manage multi-step reasoning, tool calls, and checkpointing. Agents receive structured tool definitions that call back into API internal endpoints or read-only Prisma views.

---

## HTTP Routes (Overview)

Base path: `/v1` (see OpenAPI in ai-service for full list).

| Route area | Examples |
|------------|----------|
| Chat | `POST /v1/chat` — messages + optional RAG |
| RAG | `POST /v1/rag/ingest`, `POST /v1/rag/query` |
| Analytics | `POST /v1/analytics/ask` |
| Reports | `POST /v1/reports/generate`, `GET /v1/reports/:id` |
| Insights | Churn, sentiment, anomaly, forecasting endpoints |
| Health | `GET /health`, `GET /ready` |

Request/response shapes for chat align with `AiChatRequestSchema` in `@getero/shared`.

---

## Configuration

Key environment variables:

| Variable | Purpose |
|----------|---------|
| `JWT_SECRET` | Must match API signing secret |
| `OPENAI_API_KEY` | LLM + embeddings (optional in mock mode) |
| `DATABASE_URL` | Read/write AI tables via SQLAlchemy or HTTP to API |
| `REDIS_URL` | Rate limits, job queue, conversation cache |
| `CHROMA_HOST` | Vector store endpoint |
| `MOCK_LLM` | Return deterministic responses when true |

When `OPENAI_API_KEY` is absent, the service runs in **mock mode** for CI and local dev without billing.

---

## Scaling & Failure Modes

| Concern | Strategy |
|---------|----------|
| **Latency** | Horizontal pod autoscaling on CPU / queue depth |
| **LLM timeouts** | Circuit breaker; graceful degradation message |
| **Rate limits** | Per-org token bucket in Redis (`RATE_LIMITS.ai` in shared) |
| **Large documents** | Async ingest jobs; status polling on `KnowledgeDocument` |
| **Provider outage** | Mock/fallback model; queue retries for batch jobs |

AI failures should **not** block core OLTP — CRM/HRM/Projects routes remain available if AI `/ready` fails.

---

## Observability

- Structured logs: `request_id`, `org_id`, `user_id`, `model`, `token_usage`  
- Metrics: request count, latency histogram, tokens in/out, ingest duration  
- Traces: propagate `x-request-id` from API gateway  

High-impact actions (knowledge delete, workflow publish) should mirror audit entries via API callbacks.

---

## Local Development

```bash
# From repo root with compose running
docker compose up ai-service chroma -d

# Or direct uvicorn
cd apps/ai-service
uv sync
uvicorn app.main:app --reload --port 8001
```

Verify: `curl localhost:8001/health` and a sample chat with a valid JWT from seed login.

---

## Related

- [overview.md](./overview.md) — platform context  
- [ADR-0006](../adr/ADR-0006-ai-separate-microservice.md)  
- [ADR-0010](../adr/ADR-0010-vector-db-choice.md)  
- [modules/ai.md](../modules/ai.md) — product-facing AI module guide  
