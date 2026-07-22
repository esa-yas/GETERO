# Getero RBAC Permission Matrix

Reference matrix for role-based access control across Getero modules. Enforcement is **server-side only**; UI visibility is a convenience layer.

**Permission format:** `{module}:{resource}:{action}` or `{module}:{action}` shorthand for module-wide grants.

**Principles:** Deny by default · Least privilege · Org-scoped data · Audited admin actions

---

## 1. System roles (seed defaults)

| Role | Slug | Intended personas | Description |
|------|------|-------------------|-------------|
| Owner | `owner` | P1 Executive, P10 Admin | Full org control including billing and destructive ops |
| Admin | `admin` | P2, P5, P9, P10 | Module administration without org deletion |
| Manager | `manager` | P6, P7, team leads | Team-scoped write on HRM, projects, CRM team data |
| Member | `member` | P3, P4, P8, P12 | Standard contributor access |
| Viewer | `viewer` | Board observers, read-only finance | Read-only across granted modules |

Custom roles may compose subsets of permissions below via **Settings → Roles**.

---

## 2. Permission catalog

### Auth & users

| Permission | Description |
|------------|-------------|
| `auth:session:read` | View own sessions |
| `auth:session:revoke` | Revoke own sessions |
| `users:read` | List org users |
| `users:invite` | Invite users |
| `users:update` | Update user profile fields |
| `users:deactivate` | Deactivate users |
| `users:delete` | Hard delete (Owner only) |

### Organizations

| Permission | Description |
|------------|-------------|
| `org:read` | View org settings |
| `org:update` | Update org profile |
| `org:billing:manage` | Change plan, payment method |
| `org:delete` | Delete organization |

### RBAC

| Permission | Description |
|------------|-------------|
| `rbac:roles:read` | List roles and permissions |
| `rbac:roles:manage` | Create/update custom roles |
| `rbac:assignments:manage` | Assign roles to users |

### CRM

| Permission | Description |
|------------|-------------|
| `crm:read` | Read customers, leads, deals |
| `crm:write` | Create/update CRM records |
| `crm:delete` | Soft-delete CRM records |
| `crm:pipeline:manage` | Configure pipelines and stages |
| `crm:export` | Export CRM data |
| `crm:import` | Bulk import |

### HRM

| Permission | Description |
|------------|-------------|
| `hrm:read` | Read employee directory |
| `hrm:employees:write` | Create/update employees |
| `hrm:employees:terminate` | Terminate employees |
| `hrm:leave:request` | Submit own leave |
| `hrm:leave:approve` | Approve/reject leave |
| `hrm:reviews:read` | Read performance reviews |
| `hrm:reviews:manage` | Manage review cycles |
| `hrm:compensation:read` | Read comp bands (restricted) |

### Projects

| Permission | Description |
|------------|-------------|
| `projects:read` | View projects and tasks |
| `projects:write` | Create/update projects |
| `projects:tasks:write` | Create/update tasks |
| `projects:delete` | Archive/delete projects |
| `projects:members:manage` | Add/remove project members |

### Education

| Permission | Description |
|------------|-------------|
| `education:read` | Browse catalog |
| `education:enroll` | Self-enroll in courses |
| `education:assign` | Assign courses to users |
| `education:courses:manage` | Create/edit courses |
| `education:reports:read` | Completion analytics |

### Billing

| Permission | Description |
|------------|-------------|
| `billing:read` | View plans, subscriptions, invoices |
| `billing:write` | Create manual invoices |
| `billing:plans:manage` | CRUD billing plans (platform) |
| `billing:subscriptions:manage` | Change subscription |

### Calendar

| Permission | Description |
|------------|-------------|
| `calendar:read` | View events |
| `calendar:write` | Create/update events |
| `calendar:delete` | Cancel/delete events |
| `calendar:manage:others` | Manage others' calendars (exec assistants) |

### Files

| Permission | Description |
|------------|-------------|
| `files:read` | Download/view files |
| `files:write` | Upload files |
| `files:delete` | Delete files |
| `files:share` | Create signed share links |

### AI

| Permission | Description |
|------------|-------------|
| `ai:use` | Chat and agent endpoints |
| `ai:ingest` | Upload documents to RAG |
| `ai:admin` | Manage collections and quotas |

### Analytics

| Permission | Description |
|------------|-------------|
| `analytics:read` | Dashboards and KPIs |
| `analytics:export` | Export reports |
| `analytics:configure` | Saved reports and widgets |

### Notifications

| Permission | Description |
|------------|-------------|
| `notifications:read` | View own notifications |
| `notifications:manage` | Org notification templates |

### Audit

| Permission | Description |
|------------|-------------|
| `audit:read` | View audit log |

### Developer / integrations

| Permission | Description |
|------------|-------------|
| `developer:keys:manage` | API keys CRUD |
| `developer:webhooks:manage` | Webhook endpoints |
| `developer:webhooks:deliveries:read` | Delivery log |

### Workflows (future)

| Permission | Description |
|------------|-------------|
| `workflows:read` | View workflows |
| `workflows:manage` | Create/edit workflows |
| `workflows:execute` | Manual trigger |

---

## 3. Role × permission matrix

Legend: **Y** = granted · **—** = denied · **S** = scoped (team/department) · **O** = owner only

| Permission | Owner | Admin | Manager | Member | Viewer |
|------------|:-----:|:-----:|:-------:|:------:|:------:|
| `org:delete` | O | — | — | — | — |
| `org:billing:manage` | Y | Y | — | — | — |
| `rbac:assignments:manage` | Y | Y | — | — | — |
| `rbac:roles:manage` | Y | Y | — | — | — |
| `users:invite` | Y | Y | S | — | — |
| `users:deactivate` | Y | Y | — | — | — |
| `crm:read` | Y | Y | Y | Y | Y |
| `crm:write` | Y | Y | Y | Y | — |
| `crm:delete` | Y | Y | — | — | — |
| `crm:pipeline:manage` | Y | Y | — | — | — |
| `crm:export` | Y | Y | Y | — | — |
| `hrm:read` | Y | Y | Y | Y | Y |
| `hrm:employees:write` | Y | Y | — | — | — |
| `hrm:leave:request` | Y | Y | Y | Y | — |
| `hrm:leave:approve` | Y | Y | S | — | — |
| `hrm:reviews:manage` | Y | Y | S | — | — |
| `hrm:compensation:read` | Y | Y | — | — | — |
| `projects:read` | Y | Y | Y | Y | Y |
| `projects:write` | Y | Y | Y | Y | — |
| `projects:tasks:write` | Y | Y | Y | Y | — |
| `projects:members:manage` | Y | Y | Y | — | — |
| `education:read` | Y | Y | Y | Y | Y |
| `education:enroll` | Y | Y | Y | Y | — |
| `education:assign` | Y | Y | S | — | — |
| `education:courses:manage` | Y | Y | — | — | — |
| `billing:read` | Y | Y | — | — | Y |
| `billing:write` | Y | Y | — | — | — |
| `calendar:read` | Y | Y | Y | Y | Y |
| `calendar:write` | Y | Y | Y | Y | — |
| `files:read` | Y | Y | Y | Y | Y |
| `files:write` | Y | Y | Y | Y | — |
| `ai:use` | Y | Y | Y | Y | — |
| `ai:ingest` | Y | Y | — | — | — |
| `analytics:read` | Y | Y | Y | Y | Y |
| `analytics:export` | Y | Y | Y | — | — |
| `audit:read` | Y | Y | — | — | — |
| `developer:keys:manage` | Y | Y | — | S | — |
| `developer:webhooks:manage` | Y | Y | — | S | — |
| `notifications:read` | Y | Y | Y | Y | Y |

---

## 4. Scoped permissions (Manager role)

Managers receive **S** scopes limited to:

| Domain | Scope rule |
|--------|------------|
| HRM leave approve | Direct reports + department members if `hrbp` flag |
| HRM reviews | Same department review cycle participants |
| Education assign | Users in managed teams |
| CRM write | Deals/customers where user is `ownerId` (optional org setting) |
| User invite | Cannot invite Admin or Owner roles |

Scope evaluation: `apps/api/src/plugins/rbac.ts` + service-layer filters.

---

## 5. API route mapping (examples)

| Route | Method | Required permission |
|-------|--------|-------------------|
| `/api/v1/crm/customers` | GET | `crm:read` |
| `/api/v1/crm/customers` | POST | `crm:write` |
| `/api/v1/crm/customers/:id` | DELETE | `crm:delete` |
| `/api/v1/hrm/leave` | POST | `hrm:leave:request` |
| `/api/v1/hrm/leave/:id/approve` | POST | `hrm:leave:approve` |
| `/api/v1/billing/invoices` | GET | `billing:read` |
| `/api/v1/billing/invoices` | POST | `billing:write` |
| `/api/v1/calendar/events` | GET | `calendar:read` |
| `/api/v1/calendar/events` | POST | `calendar:write` |
| `/api/v1/webhooks/endpoints` | POST | `developer:webhooks:manage` |
| `/api/v1/ai/chat` | POST | `ai:use` |
| `/api/v1/audit` | GET | `audit:read` |
| `/api/v1/rbac/assignments` | POST | `rbac:assignments:manage` |

Full route list: OpenAPI `/docs`.

---

## 6. Platform admin (break-glass)

Separate from org roles. Platform operators may impersonate tenant support with:

- Distinct `platform:support:impersonate` permission  
- Mandatory audit event with ticket reference  
- Time-boxed session (max 1 hour)  
- Disabled in production by default unless `ENABLE_BREAK_GLASS=true`  

---

## 7. AI-specific RBAC notes

| Action | Permission | Data boundary |
|--------|------------|---------------|
| General chat | `ai:use` | RAG limited to org collection |
| Document upload | `ai:ingest` | Files module + virus scan |
| Analytics NL query | `ai:use` + `analytics:read` | Metrics only, no raw PII export |
| Tutor mode | `ai:use` + `education:read` | Course content for enrolled user |
| CSM copilot | `ai:use` + `crm:read` | Account data for owned/team accounts |

Prompt templates: `apps/ai-service/app/prompts/`.

---

## 8. Webhook event permissions

Subscribing to events requires `developer:webhooks:manage`. Event categories:

| Category | Events | Minimum read permission |
|----------|--------|-------------------------|
| CRM | `crm.deal.*`, `crm.customer.*` | `crm:read` |
| Billing | `billing.invoice.*`, `billing.subscription.*` | `billing:read` |
| HRM | `hrm.employee.*`, `hrm.leave.*` | `hrm:read` |
| Projects | `projects.task.*` | `projects:read` |

Delivery payloads exclude fields the webhook creator's role cannot read (field-level redaction).

---

## 9. Mobile client effective permissions

Mobile app uses the same JWT permission array. UI gates:

| Screen | Permission |
|--------|------------|
| CRM | `crm:read` |
| HR | `hrm:read` |
| Billing | `billing:read` |
| AI Assistant | `ai:use` |
| Admin settings | Hidden on mobile (web only) |

---

## 10. Testing RBAC

```bash
# Unit tests
pnpm --filter api test -- rbac

# Manual: issue JWT with limited permissions, assert 403
curl -H "Authorization: Bearer $TOKEN" \
     -H "X-Organization-Id: org_acme" \
     http://localhost:4000/api/v1/audit
```

Add regression test when introducing new routes: `permission required` in route schema.

---

## 11. Custom role examples

### Sales operations

`crm:read`, `crm:write`, `crm:pipeline:manage`, `crm:export`, `analytics:read`, `ai:use`

### HR coordinator

`hrm:read`, `hrm:employees:write`, `hrm:leave:approve`, `hrm:reviews:manage`, `education:assign`

### Finance analyst

`billing:read`, `analytics:read`, `analytics:export`, `crm:read` (no write)

### Integration bot (service account)

`developer:webhooks:manage`, `crm:read`, `crm:write`, `billing:read` — no UI login

---

## 12. Change log

| Date | Change |
|------|--------|
| 2026-07-22 | Initial matrix for v4.0 modules |
| 2026-Q4 (planned) | SSO group → role mapping |

---

## Related documents

- [SECURITY.md](./SECURITY.md)  
- [Threat model](./threat-model.md)  
- [Personas](../product/personas.md)  
- [API conventions](../engineering/api-conventions.md)  
