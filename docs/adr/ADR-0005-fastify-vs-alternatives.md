# ADR-0005: Fastify vs Alternatives

- **Status:** Accepted  
- **Date:** 2022-03-12 (simulated Year 1)  

## Context

Candidates for the Node API: Express, NestJS, Fastify, and full-stack Next.js route handlers.

## Decision

Use **Fastify** for `apps/api` because of:

- High performance and low overhead  
- First-class TypeScript + schema validation ecosystem  
- Plugin architecture matching modular domains (CRM, HRM, …)  
- Clear separation from the Next.js web app (no “API-in-frontend” trap)

NestJS was rejected as heavier than needed for the educational monorepo; Express was rejected for weaker modern DX defaults.

## Consequences

**Positive**

- Fast request path; explicit plugin boundaries  
- Easy OpenAPI generation path  

**Negative**

- Smaller “batteries included” surface than Nest  
- Team must establish module conventions intentionally  
