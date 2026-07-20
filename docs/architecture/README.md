# Getero System Architecture

This document describes the Getero platform architecture in a C4-style narrative: context, containers, components, and key runtime flows. Getero is an **AI-powered Enterprise Operating System** combining ERP/CRM/HRM/Projects/LMS/Analytics with a multi-tenant AI assistant.

> **Educational note:** The repository’s Git history simulates a 4-year engineering timeline. The architecture described here is the mature (Year 4) target state.

---

## 1. System Context (C4 Level 1)

```mermaid
C4Context
    title Getero — System Context
    Person(employee, "Employee / Manager", "Uses web & mobile clients")
    Person(admin, "Org Admin", "Configures tenants, roles, integrations")
    Person(learner, "Learner", "Consumes LMS + AI tutor")
    System(getero, "Getero Platform", "Multi-tenant enterprise OS with AI")
    System_Ext(idp, "Identity Provider", "OAuth/OIDC (Google, Azure AD, etc.)")
    System_Ext(llm, "LLM Provider", "OpenAI / compatible APIs")
    System_Ext(email, "Email / Calendar", "Notifications & meeting sync")
    Rel(employee, getero, "Uses")
    Rel(admin, getero, "Administers")
    Rel(learner, getero, "Learns")
    Rel(getero, idp, "Federated login")
    Rel(getero, llm, "Completions & embeddings")
    Rel(getero, email, "Outbound notifications")
```

**Actors**

| Actor | Goals |
|-------|-------|
| Employee / Manager | CRM deals, HR self-service, projects, dashboards |
| Org Admin | Tenant config, RBAC, billing, integrations |
| Platform Operator | Deploy, observe, incident response |
| Learner | Courses, assignments, AI tutoring |

---

## 2. Container Diagram (C4 Level 2)

```mermaid
flowchart TB
  subgraph Clients
    WEB[Next.js Web App<br/>apps/web]
    MOB[Flutter Mobile<br/>apps/mobile]
  end

  subgraph Edge
    ING[Ingress / TLS<br/>nginx / cloud LB]
  end

  subgraph Platform
    API[Fastify API<br/>apps/api]
    AI[AI Service FastAPI<br/>apps/ai-service]
    REDIS[(Redis<br/>cache / sessions / queues)]
    PG[(PostgreSQL<br/>primary OLTP)]
    CHROMA[(Chroma / pgvector<br/>knowledge embeddings)]
  end

  subgraph Shared
    PKG[packages/*<br/>shared · ui · config · database]
  end

  WEB --> ING
  MOB --> ING
  ING --> API
  API --> PG
  API --> REDIS
  API --> AI
  AI --> CHROMA
  AI --> PG
  AI --> REDIS
  API -.-> PKG
  WEB -.-> PKG
```

| Container | Responsibility |
|-----------|----------------|
| **Web** | Enterprise UI (modules, dashboards, AI chat) |
| **Mobile** | Field CRM, approvals, learning, notifications |
| **API** | Auth, RBAC, domain modules, audit, BFF for web/mobile |
| **AI Service** | RAG, agents, NL analytics, reports, tutor, embeddings |
| **PostgreSQL** | Tenant-scoped business data (Prisma) |
| **Redis** | Sessions, rate limits, cache, job queues |
| **Vector store** | Company knowledge chunks (Chroma default; pgvector option) |

---

## 3. Component View — API

```mermaid
flowchart LR
  subgraph API["apps/api"]
    AUTH[Auth / JWT / OAuth]
    RBAC[RBAC Guard]
    ORG[Organization]
    CRM[CRM]
    HRM[HRM]
    PRJ[Projects]
    LMS[Education]
    AN[Analytics]
    AUD[Audit Logger]
    GATE[AI Gateway Proxy]
  end
  AUTH --> RBAC
  RBAC --> ORG & CRM & HRM & PRJ & LMS & AN
  RBAC --> GATE
  ORG & CRM & HRM & PRJ & LMS & AN --> AUD
```

---

## 4. Component View — AI Service

```mermaid
flowchart TB
  subgraph AI["apps/ai-service"]
    R1[Routes: chat · rag · reports · workflows · embeddings]
    MW[JWT + Tenant middleware]
    AG[Agents: assistant · analytics · tutor · workflow]
    GR[LangGraph assistant graph]
    RAG[Ingest · Retriever · VectorStore]
    SVC[LLM · Embeddings · CompanyData]
  end
  R1 --> MW --> AG
  AG --> GR
  AG --> RAG
  AG --> SVC
  RAG --> SVC
```

**Key flows**

1. **Company knowledge chat** — JWT → tenant collection → retrieve chunks → LLM answer + citations  
2. **Document ingest** — chunk → embed → upsert tenant-scoped collection  
3. **NL analytics** — fetch metrics from API → LLM explanation + structured insights  
4. **Tutor** — course/lesson context → leveled explanation + practice prompts  

---

## 5. Multi-Tenancy Snapshot

- Every business row carries `organizationId` (or equivalent).
- JWT includes `orgId` / roles / permissions.
- AI collections are named `getero_knowledge__{orgId}`.
- Cross-tenant access is denied unless platform-admin scope applies.

See [MULTI_TENANCY.md](./MULTI_TENANCY.md) and [DATA_MODEL.md](./DATA_MODEL.md).

---

## 6. Deployment Topology

```mermaid
flowchart TB
  subgraph k8s[Kubernetes namespace: getero]
    WEB_D[web Deployment]
    API_D[api Deployment]
    AI_D[ai Deployment]
    ING2[Ingress]
  end
  PG2[(Managed PostgreSQL)]
  RD2[(Managed Redis)]
  VEC[(Chroma StatefulSet / pgvector)]
  ING2 --> WEB_D & API_D
  API_D --> AI_D
  API_D --> PG2 & RD2
  AI_D --> VEC & PG2
```

Local development uses root `docker-compose.yml` (Postgres, Redis, API, Web, AI, Chroma).

---

## 7. Cross-Cutting Concerns

| Concern | Approach |
|---------|----------|
| Auth | JWT (API-issued) + OAuth/OIDC federation |
| Authorization | RBAC with permission strings (`crm:deal:write`) |
| Observability | Structured logs, Prometheus metrics, Grafana dashboards |
| Secrets | Env / sealed secrets / cloud secret manager |
| Audit | Append-only audit events for sensitive mutations |
| Rate limits | Redis token bucket at API edge; AI route quotas |

---

## 8. Related Documents

- [SIMULATED_TIMELINE.md](./SIMULATED_TIMELINE.md) — educational Year 1–4 narrative  
- [MULTI_TENANCY.md](./MULTI_TENANCY.md)  
- [DATA_MODEL.md](./DATA_MODEL.md)  
- [../adr/README.md](../adr/README.md) — Architecture Decision Records  
- [../security/SECURITY.md](../security/SECURITY.md)  
- [../api/README.md](../api/README.md)  
