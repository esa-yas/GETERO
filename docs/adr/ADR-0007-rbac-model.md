# ADR-0007: RBAC Model

- **Status:** Accepted  
- **Date:** 2022-05-01 (simulated Year 1; refined Year 2)  

## Context

Getero modules need fine-grained authorization beyond coarse roles like “admin/user”.

## Decision

Implement **Role-Based Access Control (RBAC)** with:

- Roles bound to memberships within an organization  
- Permissions as string capabilities, e.g. `crm:opportunity:write`, `ai:rag:ingest`  
- JWT embeds resolved roles/permissions for edge checks  
- Server re-validates on sensitive operations  

Default roles: `admin`, `manager`, `employee`, `learner` (custom roles allowed).

## Consequences

**Positive**

- Predictable enterprise access control  
- Auditable permission grants  
- Works offline in JWT for UX gating  

**Negative**

- Permission explosion risk → namespace by module  
- Stale JWT permissions until refresh  
- Not a full ReBAC/ABAC system (future enhancement possible)  
