# Getero User Personas

Personas guide product decisions, UX flows, RBAC defaults, and AI prompt tone. Each persona maps to typical Getero roles, modules used daily, and jobs-to-be-done (JTBD).

---

## Persona index

| ID | Persona | Primary role | Key modules |
|----|---------|--------------|-------------|
| P1 | Executive sponsor | Owner / C-suite | Dashboard, Analytics, AI |
| P2 | Revenue leader | Admin / Manager | CRM, Billing, Analytics |
| P3 | Account executive | Member | CRM, Calendar, AI |
| P4 | Customer success manager | Member | CRM, Projects, AI |
| P5 | People operations lead | Admin | HRM, Education, Audit |
| P6 | HR business partner | Manager | HRM, Calendar |
| P7 | Engineering manager | Manager | Projects, HRM |
| P8 | Individual contributor | Member | Projects, Education |
| P9 | Finance controller | Admin | Billing, Analytics, Audit |
| P10 | Platform administrator | Admin | Settings, RBAC, Developer |
| P11 | Learner | Member / Viewer | Education |
| P12 | Integration developer | Member | Developer, Webhooks |

---

## P1 — Executive sponsor ("Elena")

**Title:** CEO / COO / GM  
**Organization:** 250–2,000 employees, multi-department  
**Technical comfort:** Moderate — prefers summaries over configuration  

### Goals

- Single dashboard for revenue, headcount, delivery, and learning health  
- Early warning on pipeline gaps, attrition, and project slippage  
- Board-ready metrics without manual spreadsheet work  

### Frustrations

- Data scattered across Salesforce, spreadsheets, and HRIS  
- Reports that disagree on the same KPI  
- AI tools that hallucinate numbers  

### Getero workflows

1. Opens **Dashboard** each morning for KPI tiles and at-risk projects  
2. Uses **AI Assistant** for executive briefs and cross-module questions  
3. Reviews **Analytics** monthly; delegates drill-down to functional leads  
4. Approves large **Billing** plan changes and enterprise integrations  

### UX requirements

- Mobile-friendly dashboard snapshot  
- One-click export to PDF for board packs  
- Plain-language AI summaries with source citations  

### Success quote

> "I need to know if we're going to hit the quarter — not click through twelve tabs."

---

## P2 — Revenue leader ("Sam")

**Title:** VP Sales / CRO  
**Organization:** B2B SaaS or industrial sales motion  
**Technical comfort:** High on CRM; moderate elsewhere  

### Goals

- Accurate pipeline forecast and stage velocity  
- Rep productivity: less admin, more selling  
- Tie billing and CRM for expansion and churn visibility  

### Frustrations

- CRM not updated after calls  
- Marketing and sales data in silos  
- Commission disputes from bad data  

### Getero workflows

1. Lives in **CRM Pipeline** and **Leads**  
2. Configures stages, probabilities, and required fields  
3. Uses **AI** for deal risk summaries and call prep  
4. Checks **Billing** for account MRR vs pipeline value  

### Permissions

- `crm:*`, `analytics:read`, `billing:read`, `ai:use`  

---

## P3 — Account executive ("Helena")

**Title:** Account Executive  
**Organization:** Quota-carrying seller  
**Technical comfort:** Moderate — mobile-first  

### Goals

- Fast access to account history before meetings  
- Log activities without friction  
- Know which deals need attention this week  

### Frustrations

- Slow CRM on mobile  
- Duplicate data entry across calendar and CRM  
- Unclear next steps on stalled deals  

### Getero workflows

1. **CRM Customers** and **Pipeline** daily  
2. **Calendar** linked to deals and customers  
3. **Search** for quick record lookup  
4. **AI** for email drafts and meeting summaries  

---

## P4 — Customer success manager ("Isabelle")

**Title:** CSM / Account Manager  
**Organization:** Post-sales retention and expansion  
**Technical comfort:** Moderate  

### Goals

- Proactive health scoring and renewal timeline  
- QBR preparation in hours, not days  
- Coordinate with support and product on at-risk accounts  

### Frustrations

- Usage data in a separate product analytics tool  
- No single view of stakeholders and open issues  
- Renewal surprises  

### Getero workflows

1. **CRM** account pages with activity timeline  
2. **Projects** for onboarding and implementation  
3. **AI CSM prompts** for QBR agendas and save plans  
4. **Webhooks** to sync health scores to external data warehouse  

---

## P5 — People operations lead ("Ava")

**Title:** Head of People / HR Director  
**Organization:** Central HR function  
**Technical comfort:** Moderate — cares about compliance  

### Goals

- Accurate employee directory and org structure  
- Streamlined leave and review cycles  
- Audit trail for sensitive changes  

### Frustrations

- HRIS doesn't talk to learning or performance tools  
- Manual leave approval bottlenecks  
- Incomplete data for workforce planning  

### Getero workflows

1. **HRM Employees**, **Leave**, **Reviews**  
2. **Education** for mandatory training assignment  
3. **Audit log** for role and compensation-adjacent changes  
4. **Workflows** (future) for onboarding checklists  

### Permissions

- `hrm:*`, `education:assign`, `audit:read`  

---

## P6 — HR business partner ("Fatima")

**Title:** HRBP  
**Organization:** Embedded with Revenue or Engineering  
**Technical comfort:** Moderate  

### Goals

- Support managers with leave coverage and review calibration  
- Visibility into team-specific trends without full HR admin access  

### Geteros workflows

1. **Leave board** for pending approvals in their departments  
2. **Reviews** calibration views  
3. **Analytics** headcount by department  

### Permissions

- `hrm:read`, `hrm:leave:approve` (scoped), `hrm:reviews:manage` (scoped)  

---

## P7 — Engineering manager ("Marcus")

**Title:** Engineering Manager  
**Organization:** Software or product development  
**Technical comfort:** High  

### Goals

- Project status without status meetings  
- Balance delivery with team capacity and leave  
- Tie learning goals to skill gaps  

### Getero workflows

1. **Projects** board and task lists  
2. **Dashboard** at-risk project widget  
3. **HRM** team leave calendar  
4. **Education** assign technical courses  

---

## P8 — Individual contributor ("Daniel")

**Title:** Designer / Engineer / Analyst  
**Organization:** Any department  
**Technical comfort:** Varies  

### Goals

- Clear tasks and deadlines  
- Easy leave requests and course enrollment  
- Minimal context switching  

### Getero workflows

1. **Projects** personal task list  
2. **Education** course catalog and progress  
3. **Leave** self-service requests  
4. **Notifications** for approvals and mentions  

### Permissions

- `projects:read`, `projects:tasks:write` (own), `hrm:leave:request`, `education:enroll`  

---

## P9 — Finance controller ("Kenji")

**Title:** Controller / FP&A  
**Organization:** Finance team  
**Technical comfort:** High on spreadsheets; cautious on AI  

### Goals

- Accurate subscription and invoice data  
- MRR/ARR reporting aligned with CRM  
- Export for GL and revenue recognition  

### Frustrations

- Billing system doesn't match contract terms in CRM  
- Manual invoice reconciliation  
- No audit trail on plan changes  

### Getero workflows

1. **Billing** subscriptions, invoices, plans  
2. **Analytics** revenue series  
3. **Audit** for billing admin actions  
4. **Reports** saved views (future)  

---

## P10 — Platform administrator ("Demo Admin")

**Title:** IT Admin / RevOps  
**Organization:** Owns Getero tenant configuration  
**Technical comfort:** High  

### Goals

- User lifecycle, SSO, RBAC  
- API keys and webhook management  
- Environment promotion (sandbox → prod)  

### Getero workflows

1. **Settings → Team**, **Roles**, **Organization**  
2. **Developer** API keys and webhook endpoints  
3. **Audit** for security investigations  
4. Coordinates with **Integration developer** on SCIM and sync jobs  

### Permissions

- `admin:*` or composite admin role  

---

## P11 — Learner ("Claire")

**Title:** Any employee in training program  
**Organization:** Compliance or upskilling cohort  
**Technical comfort:** Low to moderate  

### Goals

- Find assigned courses quickly  
- Understand what's overdue  
- Get help without leaving the platform  

### Getero workflows

1. **Education** home and course player  
2. **AI Tutor** for concept questions (not quiz answers)  
3. **Notifications** for due dates  

---

## P12 — Integration developer ("Victor")

**Title:** Software engineer / integration specialist  
**Organization:** Customer or partner IT  
**Technical comfort:** Expert  

### Goals

- Reliable REST API and webhooks  
- Clear OpenAPI docs and examples  
- Idempotent writes and sandbox testing  

### Getero workflows

1. **Developer settings** — API keys, webhook test delivery  
2. OpenAPI at `/docs`  
3. Example payloads in `apps/api/src/docs/examples.ts`  
4. Subscribes to `crm.*`, `billing.*` events  

---

## Persona → role mapping (default seed)

| Getero role | Default personas |
|-------------|------------------|
| Owner | P1, P10 |
| Admin | P2, P5, P9, P10 |
| Manager | P6, P7, P2 (team lead) |
| Member | P3, P4, P8, P11, P12 |
| Viewer | Read-only finance or board observer |

Custom roles override defaults per organization. See [RBAC matrix](../security/rbac-matrix.md).

---

## Using personas in design reviews

1. **Pick primary persona** for the feature — who benefits most?  
2. **Check secondary personas** — does the flow break for IC vs admin?  
3. **AI tone** — match prompt pack (assistant vs CSM vs tutor)  
4. **Permission default** — deny by default; enable for personas that need write access  
5. **Mobile** — P3 and P8 often on phone; verify critical paths  

---

## Related documents

- [Roadmap](./roadmap.md)  
- [RBAC matrix](../security/rbac-matrix.md)  
- [CRM module](../modules/crm.md)  
- [HRM module](../modules/hrm.md)  
