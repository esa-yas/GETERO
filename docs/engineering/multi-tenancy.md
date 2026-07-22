# Multi-Tenancy

Operational rules for tenant isolation in the Getero API and supporting services. For architecture background see [MULTI_TENANCY.md](../architecture/MULTI_TENANCY.md) and [ADR-0002](../adr/ADR-0002-multi-tenancy-strategy.md).

---

## Strategy

Getero uses **shared database, row-level isolation** via `organizationId` on tenant-owned records. Platform-wide catalog rows (e.g. global billing plans) may use `organizationId = null` and are readable across tenants but not writable by them.

---

## Tenant resolution

Every authenticated, tenant-scoped request must resolve an organization before domain logic runs.

```
Authorization: Bearer <jwt>
x-organization-id: org_abc123   # required when token has no default org
```

Resolution flow (`apps/api/src/plugins/tenant.ts`):

1. Read `x-organization-id` header, else JWT `organizationId`  
2. Verify organization exists and is not soft-deleted  
3. Load user roles + permissions for that org  
4. Attach `request.organizationId` and `request.membership`  

Failure modes:

| Condition | HTTP | Code |
|-----------|------|------|
| No org in header or token | 400 | `ORG_CONTEXT_REQUIRED` |
| Unknown org | 404 | `ORG_NOT_FOUND` |
| User not a member | 403 | `ORG_MEMBERSHIP_REQUIRED` |

Platform operators with a `platform` role follow a separate path documented in [SECURITY.md](../security/SECURITY.md).

---

## Query scoping rules

### Mandatory

All repository and service queries for tenant data **must** include:

```ts
where: { organizationId: request.organizationId, /* … */ }
```

Never trust client-supplied `organizationId` in request bodies for authorization—always use the resolved tenant from middleware.

### Global/shared rows

Some entities are intentionally cross-tenant readable:

| Entity | Scope rule |
|--------|------------|
| `Plan` | `OR: [{ organizationId }, { organizationId: null }]` for reads |
| Public LMS catalog | Org-null templates + org overrides (module-specific) |

Writes to global rows (`organizationId = null`) are restricted to platform admins or denied (`PLAN_READONLY`).

### Soft deletes

Respect module `deletedAt` filters in list/get paths (e.g. calendar events). Deletes must not remove rows that other tenants could reference.

---

## Cross-service isolation

| System | Isolation mechanism |
|--------|---------------------|
| PostgreSQL | `organizationId` column + composite indexes |
| Redis | Key prefix `tenant:{orgId}:…` |
| Object storage | Path prefix `org/{orgId}/…` |
| Vector / RAG | Collection suffix `getero_knowledge__{orgId}` |
| Webhooks | Endpoints and deliveries scoped by `organizationId` |

The AI microservice validates the same JWT claims and never queries another tenant's collection.

---

## IDOR prevention checklist

When adding a new module:

- [ ] List/find/update/delete queries filter by `organizationId`  
- [ ] Route params (`:id`) are validated inside tenant scope—404 if missing in tenant, not 403 leak  
- [ ] Integration test covers cross-tenant access denial  
- [ ] Background jobs receive explicit `organizationId` in payload  
- [ ] Audit events record `organizationId` + actor  

---

## Hierarchy

```
Organization
 ├── Users (membership, roles)
 ├── Departments / Teams
 ├── Domain modules (CRM, HRM, Projects, LMS, Billing, Calendar, …)
 └── Integrations & webhooks
```

Roles and permissions are **per organization**. A user may belong to multiple orgs with different roles; the active org comes from the header/JWT for each request.

---

## Onboarding

New tenant provisioning:

1. Create `Organization`  
2. Create owner membership with admin role  
3. Seed default RBAC rows  
4. Optional: empty vector collection + default modules  
5. Invite additional users  

Billing subscriptions attach to the organization, not individual users.

---

## Threat summary

| Threat | Mitigation |
|--------|------------|
| JWT org spoofing | Signed claims; header must resolve to membership |
| Cross-tenant IDOR | Mandatory org filter; 404 in-tenant semantics |
| Cache bleed | Tenant-prefixed Redis keys |
| File path traversal | Enforce `org/{orgId}/` prefix server-side |
| AI retrieval bleed | Per-tenant vector collections + metadata filters |

Report security issues per [SECURITY.md](../security/SECURITY.md).
