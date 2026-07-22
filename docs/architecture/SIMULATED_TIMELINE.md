# Simulated 4-Year Educational Timeline

> **Disclaimer:** This timeline is a **teaching narrative**. Commit dates, author volume, and “years” in Git history are intentionally simulated so students can study how a large enterprise platform evolves. It is not a claim about real calendar development of a commercial product.

Getero’s simulated history progresses from a greenfield monorepo to a production-ready multi-tenant enterprise OS with AI.

---

## Year 1 — Foundation

**Theme:** Establish architecture, identity, and an MVP spine.

| Quarter | Focus | Outcomes |
|---------|-------|----------|
| Y1Q1 | Init & ADRs | Monorepo layout, ADRs 0001–0005, Prisma bootstrap, CI skeleton |
| Y1Q2 | Auth & orgs | JWT auth, OAuth stubs, organizations, departments, basic RBAC |
| Y1Q3 | MVP modules | Thin CRM leads + HR employees + project boards |
| Y1Q4 | Hardening | Audit log v1, seed data, early security fixes, docs baseline |

**Learning goals**

- Why ADRs matter before feature velocity  
- How multi-tenancy decisions constrain every later table  
- Cost of “just ship it” auth shortcuts  

---

## Year 2 — Growth

**Theme:** Business modules deepen; APIs stabilize; quality rises.

| Quarter | Focus | Outcomes |
|---------|-------|----------|
| Y2Q1 | CRM depth | Pipeline, opportunities, activities, sales analytics v1 |
| Y2Q2 | HRM depth | Attendance, leave, reviews, skills |
| Y2Q3 | Projects & LMS start | Sprints, milestones, courses/lessons skeleton |
| Y2Q4 | Perf & tests | Redis caching, integration tests, API versioning discipline |

**Learning goals**

- Domain modeling under changing requirements  
- Introduction of technical debt and deliberate pay-down  
- Contract testing between web and API  

---

## Year 3 — Enterprise & AI

**Theme:** Split AI into its own service; analytics mature; cloud readiness.

| Quarter | Focus | Outcomes |
|---------|-------|----------|
| Y3Q1 | Microservices boundary | `apps/ai-service` FastAPI; API AI gateway proxy |
| Y3Q2 | RAG & agents | Ingest/chunking, vector store, assistant + analytics agents |
| Y3Q3 | Analytics & LMS AI | Executive dashboards, AI tutor, report generation |
| Y3Q4 | Cloud & monitoring | K8s manifests, Prometheus/Grafana, CD pipeline |

**Learning goals**

- When to extract a microservice (AI workload isolation)  
- Tenant-safe RAG design  
- Observability as a first-class feature  

---

## Year 4 — Mature Platform

**Theme:** Mobile, enterprise hardening, automation, production readiness.

| Quarter | Focus | Outcomes |
|---------|-------|----------|
| Y4Q1 | Mobile | Flutter clients for approvals, CRM lite, learning |
| Y4Q2 | Security & compliance | Hardened RBAC, rate limits, file scanning, encryption review |
| Y4Q3 | Automation | Workflow agent, meeting summaries, runbooks |
| Y4Q4 | Production polish | SLOs, rollback drills, performance budgets, docs freeze |

**Learning goals**

- Operating a multi-app monorepo at scale  
- Incident response and rollback discipline  
- Distinguishing educational simulation from product claims  

---

## Narrative Arc (Mermaid)

```mermaid
timeline
    title Getero Simulated Engineering Timeline
    section Year 1
      Foundation : Monorepo · ADRs · Auth · MVP
    section Year 2
      Growth : CRM/HRM depth · LMS start · Tests
    section Year 3
      Enterprise : AI service · RAG · Cloud monitoring
    section Year 4
      Mature : Mobile · Hardening · Runbooks · Prod readiness
```

---

## How Students Should Use This

1. Read ADRs in chronological order (`docs/adr`).  
2. Compare Year 1 schema assumptions with Year 4 `DATA_MODEL.md`.  
3. Trace an AI request from web → API → AI service → vector store.  
4. Practice incident drills using `docs/runbooks`.  

Related: [Architecture README](./README.md) · [Roadmap](../roadmap/ROADMAP.md)

## Generated history metrics

- Target simulated engineering commits: **37,897**
- Repository tip includes those commits plus a small set of product-tree merge/milestone commits (~37,907 total on `main` at baseline).
- Authors and timestamps are synthetic educational fixtures.

