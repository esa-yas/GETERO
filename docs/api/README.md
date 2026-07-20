# Getero API Overview

The Getero HTTP surface is split between the **primary API** (`apps/api`, Fastify) and the **AI microservice** (`apps/ai-service`, FastAPI). Web and mobile clients talk primarily to the API; the API proxies or forwards AI operations as needed.

---

## Base URLs (local)

| Service | URL | OpenAPI |
|---------|-----|---------|
| API | http://localhost:4000 | http://localhost:4000/docs |
| AI | http://localhost:8000 | http://localhost:8000/docs |
| Web | http://localhost:3000 | — |

---

## Common Headers

| Header | Required | Description |
|--------|----------|-------------|
| `Authorization` | Yes (prod) | `Bearer <jwt>` |
| `X-Tenant-Id` | Recommended | Organization id; must match JWT |
| `Content-Type` | For JSON bodies | `application/json` |
| `X-Request-Id` | Optional | Correlation id |

---

## API Domains (Fastify)

| Prefix | Domain |
|--------|--------|
| `/auth` | Login, refresh, OAuth callbacks |
| `/orgs` | Organizations, members, invites |
| `/crm` | Leads, accounts, opportunities |
| `/hrm` | Employees, leave, reviews |
| `/projects` | Projects, tasks, sprints |
| `/lms` | Courses, enrollments, exams |
| `/analytics` | Dashboards & reports |
| `/ai` | BFF proxy to AI service |
| `/internal/ai` | Trusted metrics for AI service |

Exact routes evolve with modules; treat OpenAPI as source of truth at runtime.

---

## AI Service Routes (FastAPI)

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/health` | Liveness |
| GET | `/ready` | Readiness |
| POST | `/v1/chat` | Company knowledge assistant |
| POST | `/v1/rag/ingest` | Ingest documents |
| POST | `/v1/rag/query` | Retrieve (+ optional answer) |
| POST | `/v1/analytics/query` | NL analytics |
| POST | `/v1/reports/generate` | Report generation |
| POST | `/v1/meetings/summarize` | Meeting summary |
| POST | `/v1/tutor/ask` | LMS tutor |
| POST | `/v1/workflows/run` | Named workflows |
| POST | `/v1/embeddings` | Embed texts |

### Example — RAG ingest

```bash
curl -s http://localhost:8000/v1/rag/ingest \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Tenant-Id: org_demo" \
  -H "Content-Type: application/json" \
  -d '{
    "documents": [{
      "document_id": "doc_1",
      "title": "PTO Policy",
      "content": "Employees receive 20 days PTO annually..."
    }]
  }'
```

### Example — Analytics question

```bash
curl -s http://localhost:8000/v1/analytics/query \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Tenant-Id: org_demo" \
  -H "Content-Type: application/json" \
  -d '{"question":"Why did sales decrease?"}'
```

---

## Errors

APIs use conventional HTTP status codes:

| Code | Meaning |
|------|---------|
| 400 | Validation / missing tenant |
| 401 | Missing/invalid token |
| 403 | Tenant or permission denied |
| 404 | Resource missing **in tenant** |
| 429 | Rate limited |
| 500 | Unexpected failure |

Error bodies typically include `{ "detail": "..." }` (AI) or `{ "error": { "code", "message" } }` (API).

---

## Versioning

- AI routes are prefixed with `/v1`.  
- API module routes may introduce `/v1` as contracts stabilize.  
- Breaking changes require ADR or changelog entry.

Related: [Architecture](../architecture/README.md) · [Security](../security/SECURITY.md)
