# AI Module

Enterprise AI assistant: conversational chat, RAG over company knowledge, natural-language analytics, generated reports, and workflow automation. Split across **API** (persistence, auth, metering) and **AI service** (LLM execution).

Product surfaces: web AI assistant, mobile chat, analytics "ask" bar, admin knowledge base.

---

## Overview

| Resource | Owner | Purpose |
|----------|-------|---------|
| `KnowledgeDocument` | API (Prisma) | Uploaded docs for RAG |
| `DocumentChunk` | API + AI | Text chunks + vector refs |
| `AiConversation` | API | Chat session metadata |
| `AiMessage` | API | Message history |
| `AiReport` | API | Long-form generated reports |
| `WorkflowDefinition` | API | Automation graphs |
| `WorkflowRun` | API | Execution instances |

Runtime inference runs in `apps/ai-service` — see [ai-service.md](../architecture/ai-service.md).

---

## Capabilities

### Company knowledge chat

Users ask questions; optional RAG retrieves relevant chunks from tenant documents.

Request shape (`AiChatRequestSchema`):

```typescript
{
  messages: [{ role: "user" | "assistant" | "system" | "tool", content: string }],
  useRag: boolean,      // default true
  topK?: number         // 1–20 retrieval depth
}
```

Responses include assistant text and optional citation metadata when RAG is enabled.

### Document ingest

1. Upload file via API `/files` or paste text into knowledge admin  
2. `KnowledgeDocument` created with `status: PENDING`  
3. AI service chunks, embeds, indexes  
4. Status → `READY`; failures → `FAILED` with retry  

Supported sources: PDF, markdown, plain text, HTML (via classifier).

### Natural-language analytics

`AnalyticsQuestionSchema` drives NL queries:

```typescript
{
  question: string,
  modules: string[],     // default ["crm", "analytics"]
  timeRange: string      // e.g. "last_90_days"
}
```

Analytics agent fetches metric snapshots from API, returns narrative + structured insights.

### Specialized agents

| Agent | Use case |
|-------|----------|
| Meeting summary | Transcript → summary + action items |
| Churn | At-risk customer scoring |
| Sentiment | Classify feedback tone |
| Tutor | Course-aware learning help |
| Workflow | Multi-step LangGraph automations |

Routes under AI service `/v1/insights/*` and `/v1/agents/*`.

---

## API Routes (Gateway)

Base: `/api/v1/ai` — proxies to AI service with JWT forwarding.

| Method | Path | Permission | Description |
|--------|------|------------|-------------|
| POST | `/chat` | `ai:read` | Send chat message |
| GET | `/conversations` | `ai:read` | List conversations |
| GET | `/conversations/:id` | `ai:read` | Message history |
| POST | `/knowledge` | `ai:manage` | Register document |
| POST | `/knowledge/:id/ingest` | `ai:manage` | Trigger processing |
| POST | `/analytics/ask` | `ai:read` | NL analytics question |
| POST | `/reports` | `ai:read` | Request report generation |
| GET | `/reports/:id` | `ai:read` | Poll report status |

Direct AI service access is internal-only in production; clients use API gateway.

---

## Permissions & Quotas

| Permission | Grants |
|------------|--------|
| `ai:read` | Chat, analytics ask, view reports |
| `ai:manage` | Knowledge base, workflow definitions |

Plan limits (`PLAN_LIMITS` in `@getero/shared`):

- `aiTokensPerMonth` — enforced via `UsageRecord` metric `ai_tokens`  
- Rate limit: 30 requests/minute per org (`RATE_LIMITS.ai`)  

Errors: `AI_RATE_LIMITED`, `AI_CONTEXT_TOO_LARGE`, `AI_SERVICE_UNAVAILABLE`.

---

## Multi-Tenancy & Security

- Vector collections isolated: `getero_knowledge__{orgId}`  
- JWT must include same `orgId` as knowledge document rows  
- Tool calls that mutate data go through API with user's permissions — AI never bypasses RBAC  
- PII redaction in logs; document content not logged at info level  

---

## Mock Mode

When `OPENAI_API_KEY` is unset, AI service returns deterministic mock completions. Enables:

- CI integration tests without API costs  
- Local dev without external network  
- Demo environments with predictable responses  

---

## Web & Mobile

- **Web** — `ai_assistant_screen`, command palette AI shortcuts, dashboard NL bar  
- **Mobile** — `ai_assistant_screen.dart`, shared `AiMessage` model  

Both use API gateway; mobile does not call AI service directly.

---

## Domain Events & Audit

High-impact actions logged to audit:

- Knowledge document delete / reprocess  
- Workflow definition publish  
- Report export containing sensitive metrics  

Future: emit `ai.conversation.started`, `ai.document.ingested` in shared events.

---

## Related

- [ai-service.md](../architecture/ai-service.md) — technical architecture  
- [ADR-0006](../adr/ADR-0006-ai-separate-microservice.md)  
- [ADR-0010](../adr/ADR-0010-vector-db-choice.md)  
- [education.md](./education.md) — tutor agent context  
- Shared types: `AiChatRequestSchema`, `AnalyticsQuestionSchema` in `@getero/shared`  
