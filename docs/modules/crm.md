# CRM Module

Customer relationship management for B2B sales: accounts, contacts, leads, opportunities, deals, pipelines, and activity tracking. Implementation lives in `apps/api/src/modules/crm/` with shared schemas in `packages/shared/src/schemas/crm.ts`.

---

## Overview

| Entity | Purpose |
|--------|---------|
| **Customer** | Account / company record with status lifecycle |
| **Contact** | Person linked to a customer |
| **Lead** | Pre-qualification opportunity with scoring |
| **Opportunity** | Qualified pipeline item (optional parallel to deals) |
| **Deal** | Primary sales object on a pipeline stage |
| **Pipeline / Stage** | Configurable sales process |
| **DealActivity** | Calls, emails, meetings, notes |
| **CustomerNote** | Internal account notes |
| **EmailThread** | Linked email conversation metadata |

All records are tenant-scoped via `organizationId`.

---

## Customer Lifecycle

```
PROSPECT → ACTIVE → INACTIVE
                ↘ CHURNED
```

- **PROSPECT** — identified target, not yet paying  
- **ACTIVE** — current customer  
- **INACTIVE** — dormant but recoverable  
- **CHURNED** — lost customer (retention analytics)  

Status changes emit `crm.customer.status_changed` domain events.

---

## Sales Pipeline

Default seed pipeline stages:

1. Qualification (10%)  
2. Discovery (25%)  
3. Proposal (50%)  
4. Negotiation (75%)  
5. Closed Won (100%)  
6. Closed Lost (0%)  

Deals reference `pipelineId` + `stageId`. Moving stages updates `probability` from stage defaults and emits `crm.deal.stage_changed`. Won/lost transitions set `status`, `closedAt`, and fire webhook events (`deal.won`, `deal.lost`).

---

## API Routes

Base: `/api/v1/crm` — requires auth, org header, and `crm:*` permissions.

| Method | Path | Permission | Description |
|--------|------|------------|-------------|
| GET | `/customers` | `crm:read` | Paginated customer list |
| POST | `/customers` | `crm:write` | Create customer |
| GET | `/customers/:id` | `crm:read` | Customer detail + contacts |
| PATCH | `/customers/:id` | `crm:write` | Update customer |
| GET | `/leads` | `crm:read` | Lead inbox |
| POST | `/leads` | `crm:write` | Create lead |
| POST | `/leads/:id/convert` | `crm:write` | Convert to customer/deal |
| GET | `/deals` | `crm:read` | Deal list / board data |
| POST | `/deals` | `crm:write` | Create deal |
| PATCH | `/deals/:id/stage` | `crm:write` | Move deal stage |
| GET | `/pipelines` | `crm:read` | List pipelines + stages |
| POST | `/deals/:id/activities` | `crm:write` | Log activity |

See [api-conventions.md](../engineering/api-conventions.md) for pagination and error shapes.

---

## Permissions

| Permission | Grants |
|------------|--------|
| `crm:read` | View customers, leads, deals, pipeline |
| `crm:write` | Create/update records, log activities |
| `crm:manage` | Pipeline configuration, bulk operations |
| `crm:delete` | Soft-delete records |

Role **SALES_REP** includes read/write; **MANAGER** adds manage on team-owned records.

---

## Web & Mobile Surfaces

- **Web** — Kanban pipeline board (`apps/web/src/components/crm/pipeline-board.tsx`), customer detail, activity timeline  
- **Mobile** — CRM screen with customers, leads, deals; offline-friendly list caching via repositories  

---

## Domain Events

Typed events in `@getero/shared` (`events.ts`):

- `crm.customer.created`, `crm.customer.updated`, `crm.customer.status_changed`  
- `crm.lead.qualified`, `crm.lead.converted`  
- `crm.deal.created`, `crm.deal.stage_changed`, `crm.deal.won`, `crm.deal.lost`  
- `crm.deal.activity_logged`  

Webhook subscribers can filter on overlapping types from `WEBHOOK_EVENT_TYPES`.

---

## Data Model Notes

- Monetary fields use `Decimal(18,2)` — API exposes numbers; clients format with `formatCurrency`  
- `ownerId` links to `User` for rep assignment and dashboard filters  
- Soft delete via `deletedAt` — list endpoints exclude deleted by default  
- Tags via `TaggedEntity` with `entityType: CUSTOMER | LEAD | DEAL`  

Prisma models: `Customer`, `Contact`, `Lead`, `Deal`, `Pipeline`, `PipelineStage`, `DealActivity`.

---

## Seed Data

Acme Corp demo includes:

- **Globex Industries** — active customer, open deal in Proposal  
- **Initech** — prospect with discovery-stage deal  
- Sample deal activity and customer note  

Run `pnpm db:seed` after migrations.

---

## Related

- [billing.md](./billing.md) — invoice linkage for won deals (future)  
- [ai.md](./ai.md) — churn agent, NL pipeline analytics  
- [webhooks.md](./webhooks.md) — outbound event delivery  
- [ADR-0008](../adr/ADR-0008-event-audit-logging.md)  
