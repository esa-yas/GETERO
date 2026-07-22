# Getero AI Service

Production-oriented FastAPI microservice for Getero’s AI capabilities: company knowledge RAG, natural-language analytics, report generation, meeting summaries, LMS tutoring, and LangGraph workflows.

## Stack

| Concern | Technology |
|---------|------------|
| API | FastAPI + Uvicorn |
| Settings | Pydantic Settings |
| Logging | structlog |
| Agents | LangChain / LangGraph |
| Vectors | Chroma (default) or pgvector-compatible interface |
| Auth | JWT validation (aligned with API gateway) |

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Liveness |
| GET | `/ready` | Readiness (LLM + vector store) |
| POST | `/v1/chat` | Company knowledge assistant |
| POST | `/v1/rag/ingest` | Document ingest + chunking |
| POST | `/v1/rag/query` | RAG retrieval + answer |
| POST | `/v1/analytics/query` | NL analytics (“why did sales decrease”) |
| POST | `/v1/reports/generate` | Structured report generation |
| POST | `/v1/meetings/summarize` | Meeting summary |
| POST | `/v1/tutor/ask` | LMS AI tutor |
| POST | `/v1/workflows/run` | LangGraph workflow execution |
| POST | `/v1/embeddings` | Embedding generation |

## Local development

```bash
cd apps/ai-service
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
# Optional Chroma client (when VECTOR_STORE_BACKEND=chroma):
# pip install 'chromadb>=0.5.0'

export JWT_SECRET=dev-secret-change-me
export OPENAI_API_KEY=  # optional; mocks used when unset
export VECTOR_STORE_BACKEND=memory  # or chroma / pgvector

uvicorn app.main:app --reload --port 8000
```

OpenAPI docs: http://localhost:8000/docs

## Tests

```bash
pytest
```

## Configuration

See root `.env.example`. Key variables:

- `AI_SERVICE_HOST` / `AI_SERVICE_PORT`
- `JWT_SECRET` / `JWT_ALGORITHM`
- `OPENAI_API_KEY` / `LLM_MODEL` / `EMBEDDING_MODEL`
- `VECTOR_STORE_BACKEND` (`chroma` | `pgvector` | `memory`)
- `CHROMA_HOST` / `CHROMA_PORT` / `DATABASE_URL`
- `API_BASE_URL` (company data bridge)

## Docker

```bash
docker build -t getero-ai -f apps/ai-service/Dockerfile apps/ai-service
# or from repo root via docker compose
docker compose up ai
```

## Architecture notes

- When `OPENAI_API_KEY` is missing, LLM and embedding services return deterministic mocks so local/CI flows work without external calls.
- Tenant isolation is enforced via `X-Tenant-Id` + JWT claims middleware.
- The assistant graph is a LangGraph-style state machine: retrieve → reason → respond → (optional) tool calls.
