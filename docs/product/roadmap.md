# Getero Product Roadmap

Strategic roadmap for the Getero Enterprise OS — a unified platform spanning CRM, HRM, projects, learning, billing, analytics, and AI. Timelines are indicative and adjusted quarterly based on customer feedback, compliance requirements, and platform stability.

---

## Vision

**2026–2028:** Become the default operating system for mid-market and enterprise teams (100–5,000 employees) that outgrew point solutions but cannot afford bespoke ERP implementations.

**North-star outcomes:**

- Single source of truth for customer, people, and delivery data  
- AI that acts on workspace context — not generic chat  
- Enterprise-grade security, auditability, and extensibility (API + webhooks)  
- Time-to-value under 30 days for standard deployments  

---

## Release train model

| Track | Cadence | Audience |
|-------|---------|----------|
| **Stable** | Monthly tagged releases | Production tenants |
| **Preview** | Bi-weekly | Design partners, sandbox orgs |
| **Labs** | Continuous | Opt-in feature flags |

Semantic versioning applies to public API (`/api/v1/*`). Breaking API changes require a major version bump and 6-month deprecation window.

---

## Phase 1 — Foundation (Shipped: Q1–Q2 2026)

Core platform scaffolding delivered in v4.0.

### Platform

- [x] Multi-tenant Postgres schema with organization scoping  
- [x] JWT auth, refresh rotation, RBAC enforcement  
- [x] Fastify API with OpenAPI docs  
- [x] Next.js web shell with module navigation  
- [x] Flutter mobile read-heavy views  
- [x] Python AI service with RAG pipeline stub  

### Modules (MVP)

- [x] CRM: customers, leads, deals, pipeline  
- [x] HRM: employees, leave, reviews  
- [x] Projects: projects, tasks, status tracking  
- [x] Education: courses, enrollments  
- [x] Billing: plans, subscriptions, invoices (internal ledger)  
- [x] Calendar: events, attendees, entity linking  
- [x] Notifications, audit log, search (mock + API)  

### Exit criteria

- Demo org seeds in under 5 minutes  
- 95% unit test pass on critical services  
- SOC 2 Type I readiness checklist 80% complete  

---

## Phase 2 — Enterprise hardening (Q3–Q4 2026)

Focus: production deployments, integrations, and operational maturity.

### Security & compliance

- [ ] SSO / OIDC federation (Okta, Azure AD, Google Workspace)  
- [ ] MFA enforcement at org policy level  
- [ ] Field-level encryption for sensitive HR attributes  
- [ ] SOC 2 Type I audit completion  
- [ ] GDPR data export and deletion workflows  
- [ ] Penetration test remediation sprint  

### Integrations

- [ ] Stripe / Adyen payment gateway adapter  
- [ ] Google Calendar & Outlook two-way sync  
- [ ] Slack & Teams notification channels  
- [ ] Webhook delivery dashboard with replay  
- [ ] SCIM 2.0 user provisioning (beta)  

### AI (production path)

- [ ] Tenant-isolated vector collections (Chroma → managed option)  
- [ ] Document ingest pipeline (PDF, DOCX, CSV) with classification  
- [ ] Analytics agent: NL queries over approved metrics  
- [ ] Meeting summary agent with calendar integration  
- [ ] Prompt registry (`app/prompts/`) versioned per tenant tier  

### Web & mobile

- [ ] Playwright e2e suite in CI (login, CRM, billing, search)  
- [ ] Command palette global search (Cmd+K)  
- [ ] Mobile offline cache for directory and notifications  
- [ ] Role-aware UI (hide actions user cannot perform)  

### Exit criteria

- 99.5% API availability SLO over 30 days (staging)  
- p95 API latency < 300ms for read endpoints  
- Zero critical findings open from external pentest  

---

## Phase 3 — Intelligence & automation (H1 2027)

Focus: differentiated AI, workflow automation, and predictive analytics.

### Workflow engine

- [ ] Visual workflow builder (triggers, conditions, actions)  
- [ ] Cross-module actions: create task, notify owner, update deal stage  
- [ ] Scheduled jobs with idempotency keys  
- [ ] Workflow run history and dead-letter queue  

### Predictive analytics

- [ ] Churn risk scoring (CRM + billing + support signals)  
- [ ] Pipeline forecast with confidence bands  
- [ ] Headcount planning scenarios  
- [ ] Learning completion predictions  

### AI agents (GA)

- [ ] Assistant: RAG + tool use (read records, draft emails)  
- [ ] CSM copilot: QBR prep, renewal playbook  
- [ ] Tutor: adaptive learning paths  
- [ ] Report builder: scheduled executive PDFs  

### Marketplace (preview)

- [ ] Third-party integration catalog  
- [ ] OAuth app registration for partners  
- [ ] Revenue share billing for marketplace apps  

---

## Phase 4 — Scale & global (H2 2027 – 2028)

### Infrastructure

- [ ] Multi-region active-active (EU + US)  
- [ ] Read replicas and connection pooling tier  
- [ ] Customer-managed encryption keys (CMEK) option  
- [ ] Dedicated single-tenant clusters for regulated industries  

### Localization

- [ ] UI: EN, ES, FR, DE, PT-BR  
- [ ] Locale-aware date, currency, and number formatting  
- [ ] RTL layout support (Arabic)  

### Advanced HRM

- [ ] Compensation bands and offer letters  
- [ ] Benefits enrollment integrations  
- [ ] Time tracking and payroll export  

### Advanced CRM

- [ ] CPQ (configure, price, quote) lite  
- [ ] Partner portal and deal registration  
- [ ] Marketing automation hooks  

---

## Module-specific milestones

### CRM

| Milestone | Target | Notes |
|-----------|--------|-------|
| Email sync | Q4 2026 | Gmail + Outlook |
| Custom fields | Q3 2026 | Admin UI |
| Territory management | H1 2027 | Enterprise tier |
| CPQ lite | H2 2027 | Quote PDF export |

### HRM

| Milestone | Target | Notes |
|-----------|--------|-------|
| Org chart | Q3 2026 | Interactive |
| eSignatures for reviews | Q4 2026 | DocuSign adapter |
| Workforce planning | H1 2027 | Headcount scenarios |

### Projects

| Milestone | Target | Notes |
|-----------|--------|-------|
| Gantt view | Q3 2026 | Web |
| Resource allocation | Q4 2026 | Capacity heatmap |
| Jira import | H1 2027 | One-way sync |

### Education

| Milestone | Target | Notes |
|-----------|--------|-------|
| SCORM import | Q4 2026 | Basic packages |
| Skills matrix | H1 2027 | Role mapping |
| Certification expiry alerts | Q3 2026 | Notifications |

### Billing

| Milestone | Target | Notes |
|-----------|--------|-------|
| Stripe live | Q4 2026 | Cards + ACH |
| Usage metering | H1 2027 | AI tokens, seats |
| Revenue recognition export | H2 2027 | Finance systems |

---

## Deprecations & migrations

| Item | EOL | Replacement |
|------|-----|-------------|
| HS256 JWT (dev only) | Q4 2026 | RS256 + JWKS |
| Mock search index (web) | Q3 2026 | API-backed search |
| Internal billing ledger only | Q4 2026 | Gateway-backed payments |

Migration guides published 90 days before EOL in `docs/runbooks/`.

---

## Success metrics (2026)

| Metric | Target |
|--------|--------|
| Active design partner orgs | 12 |
| Module adoption (3+ modules) | 70% of tenants |
| Weekly active users / licensed seats | 55% |
| AI assistant messages / WAU | 4+ |
| Net revenue retention (partners) | 110% |
| Support CSAT | 4.5 / 5 |

---

## How to influence the roadmap

1. **Design partners** — quarterly roadmap review calls  
2. **GitHub Discussions** — feature requests tagged by module  
3. **Support tickets** — escalated patterns feed prioritization  
4. **Enterprise contracts** — committed roadmap items with dates in order form  

Priority framework: **security > compliance > reliability > enterprise blockers > revenue features > UX polish > labs**.

---

## Related documents

- [Architecture overview](../architecture/overview.md)  
- [AI module](../modules/ai.md)  
- [Security model](../security/SECURITY.md)  
- [Deploy runbook](../runbooks/deploy.md)  
