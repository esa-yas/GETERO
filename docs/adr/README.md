# Architecture Decision Records (ADRs)

ADRs capture significant technical decisions for Getero. Each record explains **context**, **decision**, and **consequences**.

## Index

| ADR | Title | Status |
|-----|-------|--------|
| [ADR-0001](./ADR-0001-monorepo.md) | Monorepo | Accepted |
| [ADR-0002](./ADR-0002-multi-tenancy-strategy.md) | Multi-tenancy strategy | Accepted |
| [ADR-0003](./ADR-0003-auth-jwt-oauth.md) | Auth: JWT + OAuth | Accepted |
| [ADR-0004](./ADR-0004-prisma-orm.md) | Prisma ORM | Accepted |
| [ADR-0005](./ADR-0005-fastify-vs-alternatives.md) | Fastify vs alternatives | Accepted |
| [ADR-0006](./ADR-0006-ai-separate-microservice.md) | AI as separate microservice | Accepted |
| [ADR-0007](./ADR-0007-rbac-model.md) | RBAC model | Accepted |
| [ADR-0008](./ADR-0008-event-audit-logging.md) | Event / audit logging | Accepted |
| [ADR-0009](./ADR-0009-mobile-flutter.md) | Mobile Flutter choice | Accepted |
| [ADR-0010](./ADR-0010-vector-db-choice.md) | Vector DB choice | Accepted |
| [ADR-0011](./ADR-0011-billing-subscriptions.md) | Billing & subscriptions model | Accepted |
| [ADR-0012](./ADR-0012-calendar-scheduling.md) | Calendar & scheduling model | Accepted |

## Format

```markdown
# ADR-NNNN: Title
- Status
- Date
- Context
- Decision
- Consequences
```

## Process

1. Propose ADR in a PR with status **Proposed**.  
2. Discuss trade-offs in review.  
3. Merge as **Accepted** (or **Rejected** / **Superseded**).  
4. Do not silently rewrite history; supersede with a new ADR instead.
