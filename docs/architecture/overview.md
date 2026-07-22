# Getero Architecture Overview

Getero is an **AI-powered Enterprise Operating System** — a multi-tenant platform that unifies CRM, HRM, Projects, Learning, Analytics, Billing, and an AI assistant behind a single identity, data model, and operational stack.

This document is the entry point for engineers onboarding to the codebase. For deeper dives, see linked architecture notes, ADRs, and module guides.

---

## Design Principles

| Principle | What it means in practice |
|-----------|---------------------------|
| **Tenant-first** | Every business record is scoped by `organizationId`; JWTs carry org context |
| **Modular monolith API** | One Fastify service with clear module boundaries, not premature microservices |
| **AI as a peer service** | Python FastAPI handles LLM/RAG workloads; API remains system of record |
| **Shared contracts** | `@getero/shared` owns Zod schemas, events, validators, and error codes |
| **Audit by default** | Sensitive mutations emit audit events; domain events feed webhooks |
| **Progressive complexity** | Mock LLM mode, seed data, and compose stack enable local dev without cloud deps |

---

## High-Level Topology

```mermaid
flowchart TB
  subgraph Clients
    WEB[Web — Next.js]
    MOB[Mobile — Flutter]
  end

  subgraph Platform
    API[API — Fastify + Prisma]
    AI[AI Service — FastAPI]
  end

  subgraph Data
    PG[(PostgreSQL)]
    REDIS[(Redis)]
    VEC[(Vector Store)]
  end

  WEB --> API
  MOB --> API
  API --> PG
  API --> REDIS
  API --> AI
  AI --> PG
  AI --> VEC
  AI --> REDIS
```

**Request path (typical):**

1. Client authenticates against API → receives JWT with `orgId`, roles, permissions  
2. Client sends `Authorization: Bearer …` and `x-organization-id` on module routes  
3. API validates JWT, checks RBAC, executes Prisma queries with tenant filter  
4. AI requests are proxied or called directly with the same JWT; AI validates independently  

---

## Repository Layout

```
apps/
  api/           Fastify REST API — auth, modules, audit, webhooks
  web/           Next.js enterprise UI
  mobile/        Flutter field + learning client
  ai-service/    Python FastAPI — RAG, agents, NL analytics

packages/
  shared/        Cross-app types, Zod schemas, events, validators, errors
  database/      Prisma schema, migrations, seed
  ui/            Shared React component library
  config/        ESLint, Prettier, tsconfig bases

docs/            Architecture, modules, ADRs, runbooks
infrastructure/  Docker Compose, Kubernetes manifests
```

---

## Core Platform Layers

### Identity & access

- **Users** are global; **membership** is per-organization via `UserRole`
- **Roles** map to **permissions** as `module:action` strings (e.g. `crm:write`)
- **JWT claims** include `sub`, `orgId`, `roles`, `permissions`
- OAuth/OIDC federation is supported for enterprise SSO (see ADR-0003)

### Multi-tenancy

- Row-level isolation via `organizationId` on tenant-owned tables
- Soft deletes (`deletedAt`) on many entities for recoverability
- Organization settings hold timezone, locale, currency, feature flags
- See [MULTI_TENANCY.md](./MULTI_TENANCY.md) and [engineering/multi-tenancy.md](../engineering/multi-tenancy.md)

### Data model

PostgreSQL is the single OLTP store. Prisma models cover:

- **Org core** — organizations, departments, teams, invitations  
- **CRM** — customers, contacts, leads, deals, pipelines, activities  
- **HRM** — employees, leave, attendance, reviews, skills  
- **Projects** — projects, kanban, sprints, tasks, time entries  
- **LMS** — courses, modules, lessons, enrollments, exams  
- **AI** — knowledge documents, chunks, conversations, workflows  
- **Billing** — plans, subscriptions, invoices, payments, usage  
- **Platform** — notifications, files, tags, API keys, webhooks  

See [DATA_MODEL.md](./DATA_MODEL.md) for entity relationships.

### Eventing & integrations

Domain events are typed in `@getero/shared` (`events.ts`). The API writes business data and emits events through an outbox for:

- **Webhooks** — tenant-configured HTTP endpoints  
- **Audit log** — compliance trail for sensitive actions  
- **Analytics** — metric snapshots and activity feed  

Webhook event types overlap with public domain events; see [modules/webhooks.md](../modules/webhooks.md).

---

## Module Map

| Module | API prefix | Primary entities | Client surfaces |
|--------|------------|------------------|-----------------|
| Organization | `/api/v1/org` | org, users, roles, invites | Settings, admin |
| CRM | `/api/v1/crm` | customers, deals, pipeline | Web pipeline, mobile CRM |
| HRM | `/api/v1/hrm` | employees, leave, reviews | Web HR, mobile approvals |
| Projects | `/api/v1/projects` | projects, tasks, sprints | Web board, mobile tasks |
| LMS | `/api/v1/lms` | courses, enrollments | Web learning, mobile education |
| Billing | `/api/v1/billing` | plans, invoices, usage | Admin billing |
| AI | `/api/v1/ai` + ai-service | chat, RAG, reports | Assistant UI, analytics NL |
| Analytics | `/api/v1/analytics` | dashboards, metrics | Dashboards |

Module-specific guides: [crm.md](../modules/crm.md), [hrm.md](../modules/hrm.md), [projects.md](../modules/projects.md), [education.md](../modules/education.md), [ai.md](../modules/ai.md).

---

## AI Architecture (Summary)

The AI service is a separate deployable (ADR-0006). Responsibilities:

- **RAG chat** over tenant knowledge collections  
- **Agents** — assistant, analytics, tutor, meeting summary, churn/sentiment  
- **Document ingest** — chunk, embed, index  
- **NL analytics** — natural language questions over CRM/HR/project metrics  

JWT + tenant middleware gate every route. Vector collections are namespaced per org. Full detail: [ai-service.md](./ai-service.md).

---

## Deployment Environments

| Environment | Purpose | Data |
|-------------|---------|------|
| **local** | Developer machines | Docker Compose + seed |
| **staging** | Pre-production QA | Anonymized or synthetic |
| **production** | Live tenants | Managed Postgres, Redis, secrets |

Kubernetes manifests live under `infrastructure/k8s/`. Deploy and rollback procedures: [runbooks/deploy.md](../runbooks/deploy.md), [runbooks/rollback.md](../runbooks/rollback.md).

---

## Observability & Operations

- **Structured JSON logs** with `requestId`, `orgId`, `userId`  
- **Health endpoints** — `/health` (API, AI), `/ready` (AI with deps)  
- **Metrics** — request latency, error rates, AI token usage  
- **Incident response** — [runbooks/incident-response.md](../runbooks/incident-response.md)  

See [engineering/observability.md](../engineering/observability.md).

---

## Security Posture (Summary)

- Passwords bcrypt-hashed; sessions revocable  
- RBAC enforced at route level; permission checks cached per request  
- API keys scoped with explicit permission lists  
- Webhook HMAC signatures on delivery  
- No card data in API — billing uses processor refs via `externalRef`  
- Full policy: [security/SECURITY.md](../security/SECURITY.md)  

---

## Technology Choices (Quick Reference)

| Concern | Choice | ADR |
|---------|--------|-----|
| Monorepo | pnpm workspaces + Turborepo | ADR-0001 |
| API framework | Fastify | ADR-0005 |
| ORM | Prisma + PostgreSQL | ADR-0004 |
| Auth | JWT + OAuth | ADR-0003 |
| RBAC | Role-permission strings | ADR-0007 |
| AI runtime | Python FastAPI microservice | ADR-0006 |
| Vector DB | Chroma (default) / pgvector | ADR-0010 |
| Mobile | Flutter | ADR-0009 |

---

## Local Development Quick Start

```bash
cp .env.example .env
docker compose up -d
pnpm install
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Default seed tenant: **Acme Corp** (`acme-corp`) with admin `admin@getero.local`.

---

## Related Documents

- [README.md](./README.md) — C4-style architecture (containers & components)  
- [ai-service.md](./ai-service.md) — AI microservice deep dive  
- [DATA_MODEL.md](./DATA_MODEL.md) — entity reference  
- [../adr/README.md](../adr/README.md) — Architecture Decision Records  
- [../engineering/api-conventions.md](../engineering/api-conventions.md) — REST conventions  
