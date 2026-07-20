# ADR-0001: Monorepo

- **Status:** Accepted  
- **Date:** 2022-01-15 (simulated Year 1)  
- **Deciders:** Platform architecture  

## Context

Getero spans web, API, AI, mobile, shared types, and infrastructure. Separate repositories would slow cross-cutting changes (auth contracts, shared Zod schemas, design system) and complicate the educational narrative of coherent evolution.

## Decision

Use a **pnpm monorepo** (`apps/*`, `packages/*`) with:

- Shared TypeScript packages (`@getero/shared`, `@getero/database`, `@getero/ui`, `@getero/config`)
- Python AI service co-located under `apps/ai-service`
- Root tooling for lint, CI, and docker compose

## Consequences

**Positive**

- Atomic PRs across API + web + shared types  
- Single CI graph and consistent versioning story  
- Easier onboarding for students exploring the full system  

**Negative**

- Larger clone / CI surface  
- Need clear package boundaries to avoid spaghetti imports  
- Python tooling differs from Node (accepted; isolated `pyproject.toml`)  
