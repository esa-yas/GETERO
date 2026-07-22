# API Conventions

Engineering conventions for the Getero Fastify API (`apps/api`). These rules keep clients, services, and observability aligned as modules evolve.

Related: [API overview](../api/README.md) · [Multi-tenancy](./multi-tenancy.md) · [Observability](./observability.md)

---

## Authentication headers

| Header | Required | Description |
|--------|----------|-------------|
| `Authorization` | Yes (non-public routes) | `Bearer <access_jwt>` issued by `/auth/login` or OAuth callback |
| `x-organization-id` | Yes for tenant routes | Active organization; must match JWT `organizationId` unless platform admin |
| `Content-Type` | JSON bodies | `application/json` |
| `x-request-id` | Optional | Client-supplied correlation id; echoed in responses |

### Token claims

Access tokens carry at minimum:

- `sub` — user id  
- `email` — primary email  
- `organizationId` — default org (may be overridden by header after membership check)  
- `type` — must be `access`  

Refresh tokens use `type: refresh` and a unique `jti` stored server-side.

### Pre-handler chain

Protected domain routes typically run:

1. `authenticate` — verify JWT  
2. `requireTenant` — resolve org, load membership + permissions  
3. Permission guard — e.g. `org:read`, `projects:write`

Public routes (`/health`, `/auth/*` login/register) skip tenant resolution.

---

## Pagination

Two pagination styles are supported via shared helpers in `apps/api/src/utils/pagination.ts`.

### Offset pagination

Query parameters:

| Param | Default | Notes |
|-------|---------|-------|
| `page` | `1` | 1-based page index |
| `limit` | `20` | Max `100` |
| `sortBy` | module-specific | Optional field name |
| `sortOrder` | `desc` | `asc` or `desc` |

Response shape:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 142,
    "totalPages": 8,
    "hasNext": true,
    "hasPrev": false
  }
}
```

Use offset pagination for admin tables and bounded lists where jump-to-page is useful.

### Cursor pagination

Query parameters:

| Param | Default | Notes |
|-------|---------|-------|
| `cursor` | — | Opaque id from previous `meta.nextCursor` |
| `limit` | `20` | Max `100` |
| `sortOrder` | `desc` | `asc` or `desc` |

Response shape:

```json
{
  "data": [],
  "meta": {
    "nextCursor": "clxyz…",
    "hasMore": true,
    "limit": 20
  }
}
```

Prefer cursors for high-volume feeds (notifications, audit) to avoid deep `OFFSET` cost.

---

## Errors

All operational errors return a consistent JSON envelope:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": {},
    "requestId": "550e8400-e29b-41d4-a716-446655440000"
  }
}
```

### Status codes

| HTTP | Typical `code` | When |
|------|----------------|------|
| 400 | `BAD_REQUEST`, `VALIDATION_ERROR`, `ORG_CONTEXT_REQUIRED` | Invalid input or missing tenant |
| 401 | `UNAUTHORIZED`, `INVALID_TOKEN` | Missing or bad JWT |
| 403 | `FORBIDDEN`, `ORG_MEMBERSHIP_REQUIRED` | Tenant or permission denied |
| 404 | `NOT_FOUND` | Resource absent **within tenant scope** |
| 409 | `CONFLICT` | Unique constraint / state conflict |
| 429 | `RATE_LIMITED` | Rate limit exceeded |
| 500 | `INTERNAL_ERROR` | Unexpected failure (message sanitized in production) |

`AppError` (`apps/api/src/utils/errors.ts`) is the preferred way to throw operational failures from services.

Validation from Zod or Fastify schema returns `400` with flattened field errors in `details`.

---

## Versioning

| Surface | Strategy |
|---------|----------|
| AI microservice | Prefix `/v1/*`; breaking changes require new major prefix |
| Fastify API | Module prefixes today (`/billing`, `/calendar`, …); introduce `/v1` group when stabilizing public SDK |
| OpenAPI | Served at `/docs` in development; treat as runtime source of truth |
| Database | Prisma migrations in `packages/database`; never break tenants without migration + ADR |

Breaking HTTP changes require:

1. Changelog entry  
2. ADR when the contract affects multiple clients  
3. Deprecation window when external integrators exist  

Non-breaking additions (new optional fields, new routes) ship without version bumps.

---

## Response mapping

Domain services return Prisma entities; route handlers should map to DTOs before responding:

- `apps/api/src/modules/billing/mappers.ts`  
- `apps/api/src/modules/calendar/mappers.ts`  

DTO rules:

- Dates as ISO-8601 strings (`toISOString()`)  
- Money as integer `*Cents` fields plus optional `*Formatted` display strings  
- Strip internal relations unless explicitly included  
- Never expose password hashes, refresh tokens, or platform break-glass fields  

---

## Idempotency & side effects

- **POST** creates resources; return `201` with body when applicable  
- **PATCH** partial updates; omit undefined fields  
- **DELETE** returns `204` or soft-delete payload per module  
- Payment and webhook handlers should accept idempotency keys (`externalRef`) to survive retries  

See module ADRs: [ADR-0011](../adr/ADR-0011-billing-subscriptions.md), [ADR-0012](../adr/ADR-0012-calendar-scheduling.md).
