# ADR-0008: Event / Audit Logging

- **Status:** Accepted  
- **Date:** 2022-06-18 (simulated Year 1; strengthened Year 4)  

## Context

Enterprise customers require who-did-what accountability. Integrations need reliable domain events.

## Decision

- **Audit events:** append-only `AuditEvent` rows for authentication, permission changes, data exports, deletes, and AI admin actions.  
- **Outbox pattern:** write domain events transactionally with business data; relay asynchronously to webhooks/queues.  
- **Structured logs:** JSON logs with `requestId`, `orgId`, `userId` (no secrets).  

AI service emits its own structured logs; high-impact AI actions can be mirrored via API audit endpoints.

## Consequences

**Positive**

- Compliance-friendly trail  
- Safer integrations via outbox  
- Better incident forensics  

**Negative**

- Storage growth — requires retention policies  
- Must avoid logging PII payloads indiscriminately  
