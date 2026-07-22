# ADR-0004: Prisma ORM

- **Status:** Accepted  
- **Date:** 2022-03-05 (simulated Year 1)  

## Context

The API needs a type-safe ORM with migrations, good PostgreSQL support, and a short learning curve for contributors.

## Decision

Use **Prisma** in `packages/database` as the system of record for OLTP schemas, migrations, and seed scripts. Domain repositories in the Fastify API consume the generated Prisma client.

## Consequences

**Positive**

- Excellent TypeScript DX  
- Declarative migrations with a clear schema history  
- Central schema package shared conceptually across docs and API  

**Negative**

- Complex analytics SQL may need raw queries  
- Some advanced Postgres features require escape hatches  
- AI service does not use Prisma directly (Python); it calls API or uses SQL/vector interfaces  
