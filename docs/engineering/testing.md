# Testing

How we test the Getero API (`apps/api`). Unit tests run quickly without external services; integration tests exercise the Fastify app against real Postgres and Redis when available.

Related: [API conventions](./api-conventions.md) · [API overview](../api/README.md)

---

## Layout

```
apps/api/tests/
├── unit/           # Pure logic, schemas, helpers — no network
└── integration/    # HTTP + auth + health against running dependencies
```

| Directory | Scope | Dependencies |
|-----------|-------|--------------|
| `tests/unit` | Services helpers, Zod schemas, crypto/signing, utilities | None (Prisma mocked where needed) |
| `tests/integration` | Route handlers, plugins, middleware | Postgres, Redis (local or CI) |

Vitest config lives in `apps/api/vitest.config.ts`. Tests use the `.test.ts` suffix and ESM imports with `.js` extensions (TypeScript `moduleResolution: bundler`).

---

## Commands

From the repo root:

```bash
# All API tests
pnpm --filter @getero/api test

# Unit tests only (preferred for fast feedback)
pnpm --filter @getero/api exec vitest run tests/unit

# Integration tests (requires REDIS_URL, DATABASE_URL)
pnpm --filter @getero/api test:integration

# Typecheck
pnpm --filter @getero/api typecheck
```

Watch mode during development:

```bash
pnpm --filter @getero/api test:watch
```

---

## Unit test patterns

### Schema validation

Validate Zod schemas directly — no HTTP layer required:

```typescript
import { createEventSchema } from '../../src/modules/calendar/schemas.js';

const parsed = createEventSchema.parse({
  title: 'Standup',
  startAt: '2026-07-22T09:00:00.000Z',
  endAt: '2026-07-22T09:30:00.000Z',
});
```

Service-layer rules that are not expressed in schemas (e.g. `endAt` before `startAt`) are tested by calling the service with a mocked `PrismaClient`.

### Mocking Prisma lightly

For services that orchestrate multiple queries, stub only the models you need:

```typescript
const prisma = {
  customer: { findMany: vi.fn().mockResolvedValue([]) },
} as unknown as PrismaClient;

const service = new SearchService(prisma);
```

Avoid spinning up a database for unit tests. Reserve DB assertions for integration tests.

### Pure helpers

Extract signing, hashing, backoff, and cache-key builders into testable functions under `src/utils/` or module-local helpers (e.g. `files/signing.ts`). Unit tests should cover stable output, edge cases, and error paths.

### Crypto and signatures

Webhook and file URL signing tests use fixed secrets and timestamps where determinism matters. Use `vi.spyOn(Math, 'random')` when testing jitter in retry backoff.

---

## Integration test patterns

Integration tests build the Fastify app via `buildApp()` and use `app.inject()` for in-process HTTP. Set `REDIS_URL` and `DATABASE_URL` in the environment (see `.env.example`).

Health and auth integration tests live under `tests/integration/`. Add new integration tests when verifying:

- Route wiring and status codes
- Auth + tenant header enforcement
- Plugin registration side effects

---

## Coverage expectations

Unit tests should cover:

- Exported pure functions (`computeInvoiceTotals`, `signPayload`, `mintApiKey`, etc.)
- Zod schemas for each module's write/query DTOs
- Tenant-scoped utilities (`cache-keys`, `idempotency`, `retry`)

Integration tests should cover critical paths: health checks, login/register, and at least one authenticated domain route per major module as those routes stabilize.

---

## CI

Run unit tests and typecheck on every PR. Integration tests may be gated behind a job that provisions Postgres and Redis; unit tests must pass without them.

When adding a module, add:

1. Schema tests in `tests/unit/<module>.*.test.ts`
2. Service helper tests for non-trivial logic
3. Module doc under `docs/modules/` (see billing, calendar, webhooks)
