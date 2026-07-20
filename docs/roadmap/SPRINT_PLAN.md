# Sample Sprint Plan

Two-week sprints. Examples illustrate how Getero epics break into backlog items. Velocity is illustrative for educational planning exercises.

---

## Conventions

- **Sprint length:** 10 business days  
- **Ceremonies:** planning, daily sync, review, retro  
- **Definition of Done:** tests + docs touch + tenant isolation check for data features  

---

## Sprint 1 — Monorepo Spine (Phase 1)

| ID | Story | Points |
|----|-------|--------|
| S1-1 | Scaffold pnpm workspaces & packages | 5 |
| S1-2 | Add docker-compose Postgres/Redis | 3 |
| S1-3 | Prisma init + Organization/User models | 8 |
| S1-4 | CI workflow lint/typecheck | 5 |
| S1-5 | Root README & CONTRIBUTING | 2 |

**Goal:** `pnpm install` + `docker compose up` works for DB.

---

## Sprint 8 — Auth Hardening (Phase 2)

| ID | Story | Points |
|----|-------|--------|
| S8-1 | JWT issue/refresh endpoints | 5 |
| S8-2 | OAuth Google/Azure stubs | 8 |
| S8-3 | RBAC guard middleware | 8 |
| S8-4 | Audit login/role changes | 5 |
| S8-5 | Security doc draft | 3 |

---

## Sprint 24 — CRM Pipeline (Phase 3)

| ID | Story | Points |
|----|-------|--------|
| S24-1 | Opportunity CRUD + stages | 8 |
| S24-2 | Activity timeline | 5 |
| S24-3 | Pipeline board UI | 8 |
| S24-4 | Sales conversion metrics | 5 |
| S24-5 | Permission matrix for CRM | 3 |

---

## Sprint 41 — AI Service MVP (Phase 7)

| ID | Story | Points |
|----|-------|--------|
| S41-1 | FastAPI health/ready + JWT middleware | 5 |
| S41-2 | Ingest + chunk + memory/chroma store | 8 |
| S41-3 | `/v1/chat` RAG assistant | 8 |
| S41-4 | Mock LLM fallback for CI | 3 |
| S41-5 | AI Dockerfile + compose service | 5 |

**Goal:** Ingest a policy doc and ask a grounded question locally without an API key.

---

## Sprint 52 — NL Analytics & Reports (Phase 7/8)

| ID | Story | Points |
|----|-------|--------|
| S52-1 | Company metrics internal API | 5 |
| S52-2 | Analytics agent endpoint | 8 |
| S52-3 | Report generation endpoint | 5 |
| S52-4 | Meeting summarize endpoint | 5 |
| S52-5 | Web AI insights panel | 8 |

---

## Sprint 70 — Production Readiness (Phase 10)

| ID | Story | Points |
|----|-------|--------|
| S70-1 | Ingress + HPA stubs | 5 |
| S70-2 | Prometheus metrics + Grafana dashboard | 8 |
| S70-3 | Rollback runbook drill | 5 |
| S70-4 | Rate limit AI routes | 5 |
| S70-5 | Load test critical API paths | 8 |

---

## Capacity Example

| Role | Availability | Notes |
|------|--------------|-------|
| 2× Full-stack | 8 pts each | Web + API |
| 1× AI engineer | 8 pts | Python service |
| 1× Mobile | 5 pts | Flutter (later phases) |

Adjust points to your classroom or team context. Track risks (LLM cost, tenant bugs) explicitly in each planning session.
