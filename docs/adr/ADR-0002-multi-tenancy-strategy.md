# ADR-0002: Multi-Tenancy Strategy

- **Status:** Accepted  
- **Date:** 2022-02-01 (simulated Year 1)  

## Context

Getero must host many organizations on one platform. Isolation, cost, and operational complexity trade off across database-per-tenant, schema-per-tenant, and row-level tenancy.

## Decision

Adopt **shared database + row-level isolation** via `organizationId` on all tenant data. AI knowledge uses **per-tenant vector collections**. Reserve database-per-tenant as a future premium isolation tier, not the default.

## Consequences

**Positive**

- Lower ops cost; simpler migrations  
- Fast tenant onboarding  
- Clear mental model for developers  

**Negative**

- Every query must be tenant-scoped (bug risk → mitigated by tests & helpers)  
- Noisy-neighbor risks (mitigated by rate limits & quotas)  
- Harder physical isolation for regulated customers (future tier)  
