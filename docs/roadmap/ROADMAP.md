# Getero Product Roadmap

Phased delivery of the Getero Enterprise Operating System. Phases map to product capability (not the simulated Git-year narrative). Epics are intentionally coarse for planning.

---

## Phase 1 — Foundation Architecture

**Goal:** Monorepo, configs, CI, database package, docker compose spine.

**Epics**

- E1.1 Monorepo & package boundaries  
- E1.2 Shared config (TS, ESLint, Prettier)  
- E1.3 Postgres + Redis local stack  
- E1.4 Prisma schema bootstrap & migrations pipeline  
- E1.5 CI lint/typecheck/test skeleton  

---

## Phase 2 — Authentication & Organizations

**Goal:** Secure multi-tenant identity.

**Epics**

- E2.1 Email/password auth + JWT  
- E2.2 OAuth/OIDC federation  
- E2.3 Organizations, departments, teams  
- E2.4 RBAC roles & permissions  
- E2.5 Audit events for authz changes  

---

## Phase 3 — CRM

**Goal:** Sales pipeline from lead to close.

**Epics**

- E3.1 Leads & accounts  
- E3.2 Opportunities & stages  
- E3.3 Activities & communications  
- E3.4 Sales dashboards  
- E3.5 CRM permissions & exports  

---

## Phase 4 — HR System

**Goal:** Employee lifecycle basics.

**Epics**

- E4.1 Employee directory & contracts  
- E4.2 Attendance & leave  
- E4.3 Performance reviews  
- E4.4 Skills & goals  
- E4.5 HR analytics widgets  

---

## Phase 5 — Project Management

**Goal:** Delivery tracking across teams.

**Epics**

- E5.1 Projects & milestones  
- E5.2 Tasks, Kanban, sprints  
- E5.3 Time tracking  
- E5.4 Files & comments  
- E5.5 Project health metrics  

---

## Phase 6 — Education Platform (LMS)

**Goal:** Internal learning paths and assessments.

**Epics**

- E6.1 Courses & lessons  
- E6.2 Paths & enrollments  
- E6.3 Assignments & exams  
- E6.4 Certificates  
- E6.5 LMS admin UX  

---

## Phase 7 — AI Features

**Goal:** Assistant, RAG, tutor, reports.

**Epics**

- E7.1 AI microservice FastAPI  
- E7.2 Document ingest + vector store  
- E7.3 Company knowledge chat  
- E7.4 NL analytics & meeting summaries  
- E7.5 LMS AI tutor & workflow graphs  

---

## Phase 8 — Analytics

**Goal:** Cross-module executive intelligence.

**Epics**

- E8.1 Metric marts / aggregations  
- E8.2 Executive dashboards  
- E8.3 Custom report builder  
- E8.4 Scheduled report delivery  
- E8.5 AI-assisted insights  

---

## Phase 9 — Mobile Applications

**Goal:** Flutter clients for key workflows.

**Epics**

- E9.1 Auth & org switcher  
- E9.2 Approvals & notifications  
- E9.3 CRM lite  
- E9.4 Learning player  
- E9.5 Offline-friendly caching  

---

## Phase 10 — Production Optimization

**Goal:** Hardening, SLOs, cost, and operability.

**Epics**

- E10.1 Performance budgets & caching  
- E10.2 Security review & rate limits  
- E10.3 K8s production profiles  
- E10.4 Observability SLOs & alerting  
- E10.5 Disaster recovery & rollback drills  

---

## Dependency Sketch

```mermaid
flowchart LR
  P1[Phase 1] --> P2[Phase 2]
  P2 --> P3[Phase 3]
  P2 --> P4[Phase 4]
  P2 --> P5[Phase 5]
  P2 --> P6[Phase 6]
  P3 & P4 & P5 & P6 --> P7[Phase 7]
  P3 & P4 & P5 --> P8[Phase 8]
  P2 --> P9[Phase 9]
  P7 & P8 & P9 --> P10[Phase 10]
```

See [SPRINT_PLAN.md](./SPRINT_PLAN.md) for sample iteration plans.
