# Multi-Tenancy

Getero is a **shared-application, shared-database, row-level tenant isolation** platform. Every customer organization is a tenant; all application queries are scoped by `organizationId`.

---

## Model

| Approach | Used? | Notes |
|----------|-------|-------|
| Database-per-tenant | No (default) | Reserved for future enterprise isolation tier |
| Schema-per-tenant | No | Operational complexity too high for MVP→mature path |
| **Row-level `organizationId`** | **Yes** | Primary strategy |
| Separate vector collection per tenant | Yes | AI knowledge bases |

```mermaid
flowchart LR
  REQ[Request + JWT] --> GW[API Gateway]
  GW --> TEN{Resolve orgId}
  TEN --> Q[Domain query WHERE organizationId = ?]
  TEN --> AI[AI collection getero_knowledge__orgId]
```

---

## Tenant Resolution

1. User authenticates (password or OAuth).  
2. API issues JWT containing `sub`, `orgId`, `roles`, `permissions`.  
3. Clients send `Authorization: Bearer …` and optionally `X-Tenant-Id`.  
4. Middleware rejects mismatches unless the principal is a platform admin.  
5. AI service mirrors the same claims validation and tenant collection naming.

---

## Isolation Guarantees

| Layer | Control |
|-------|---------|
| API | Prisma middleware / repository helpers inject `organizationId` |
| AI | Collection suffix + metadata `org_id` filters |
| Files | Object keys prefixed by `org/{orgId}/…` |
| Cache | Redis key prefix `tenant:{orgId}:…` |
| Audit | Every sensitive event stores `organizationId` + actor |

---

## Hierarchy Inside a Tenant

```
Organization
 ├── Departments
 ├── Teams
 ├── Users (membership + roles)
 ├── Modules data (CRM, HRM, Projects, LMS, …)
 └── Knowledge documents (RAG)
```

Platform-level operators (Getero staff) use a separate `platform` role that can list orgs but still requires explicit break-glass for data access.

---

## Onboarding Flow

1. Create `Organization`  
2. Create owner membership with `admin` role  
3. Seed default roles/permissions  
4. Optional: provision empty vector collection  
5. Invite users  

---

## Threats & Mitigations

| Threat | Mitigation |
|--------|------------|
| IDOR across tenants | Mandatory org scope in repositories; integration tests |
| JWT org spoofing | Signed JWT; header must match claim |
| Vector bleed | Per-tenant collections; never shared default collection in prod |
| Cache key collision | Tenant prefixes |

See also [SECURITY.md](../security/SECURITY.md) and [ADR-0002](../adr/ADR-0002-multi-tenancy-strategy.md).
