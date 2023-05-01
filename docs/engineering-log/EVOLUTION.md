# Getero Engineering Evolution Log (rolling window)

> Simulated educational timeline. See README educational notice.

Progress: 7545 / 37897

- `2023-04-29T13:38:43Z` — **Elena Rossi**: fix: Fix prisma client singleton hot-reload leak
- `2023-04-29T14:33:13Z` — **Kai Nakamura**: Add PostgreSQL docker compose service behind feature flag
- `2023-04-29T14:34:47Z` — **Kai Nakamura**: fix: Fix department soft-delete filtering across packages
- `2023-04-29T18:02:01Z` — **Amira Hassan**: security: Rotate default JWT secrets in examples only after incident review
- `2023-04-29T20:03:37Z` — **Diego Alvarez**: Sync .env.example with new auth vars
- `2023-04-29T20:49:07Z` — **Diego Alvarez**: fix: Fix password hash comparison timing leak path
- `2023-04-29T21:01:12Z` — **Riley Brooks**: Add composite index on users.email after incident review
- `2023-04-30T05:50:51Z` — **Amira Hassan**: Document architecture decision for monorepo (#8513)
- `2023-04-30T06:53:28Z` — **Grace Osei**: feat: Add login page and auth form validation behind feature flag
- `2023-04-30T07:12:13Z` — **Ava Chen**: fix: Fix CORS credentials for local web origin
- `2023-04-30T09:38:19Z` — **Theo Martin**: fix: Fix CORS credentials for local web origin
- `2023-04-30T14:38:41Z` — **Diego Alvarez**: docs: Document multi-tenancy isolation rules (#8517)
- `2023-04-30T15:28:36Z` — **Diego Alvarez**: test: Add organization isolation query tests behind feature flag
- `2023-04-30T15:57:37Z` — **Marcus Webb**: Add activity tracking event emitter
- `2023-04-30T17:49:09Z` — **Marcus Webb**: feat: Add health check endpoints for API with better error codes
- `2023-05-01T00:34:00Z` — **Theo Martin**: perf: Add composite index on users.email
- `2023-05-01T01:58:02Z` — **Sofia Park**: test: Add auth login happy-path test after incident review
- `2023-05-01T04:21:32Z` — **Noah Okonkwo**: Refactor error response envelope format after incident review
- `2023-05-01T07:52:37Z` — **Diego Alvarez**: refactor: Extract pagination utility for list endpoints (#8524)
- `2023-05-01T08:19:04Z` — **Grace Osei**: Fix session refresh race on concurrent tabs after incident review
- `2023-05-01T08:44:02Z` — **Noah Okonkwo**: security: Add rate limiting to auth endpoints behind feature flag
- `2023-05-01T09:40:19Z` — **Grace Osei**: Add auth login happy-path test (#8527)
- `2023-05-01T09:51:41Z` — **Grace Osei**: Add team membership association table across packages
- `2023-05-01T10:14:49Z` — **Grace Osei**: Harden password policy validation
- `2023-05-01T11:01:38Z` — **Marcus Webb**: refactor: Refactor tenant middleware shared helper across packages
- `2023-05-01T11:13:00Z` — **Diego Alvarez**: Optimize organization membership lookup across packages
- `2023-05-01T11:22:39Z` — **Diego Alvarez**: Simplify organization repository queries behind feature flag
- `2023-05-01T11:29:25Z` — **Diego Alvarez**: test: Add auth login happy-path test for multi-tenant path
- `2023-05-01T12:25:46Z` — **Hannah Lind**: docs: Clarify local development bootstrap steps
- `2023-05-01T12:52:19Z` — **Diego Alvarez**: feat: Add refresh token rotation scaffold across packages
- `2023-05-01T12:57:02Z` — **Priya Nair**: test: Add auth login happy-path test
- `2023-05-01T13:18:49Z` — **Riley Brooks**: Pin pnpm workspace package versions for multi-tenant path
- `2023-05-01T13:56:46Z` — **Kai Nakamura**: Add organization isolation query tests
- `2023-05-01T14:04:11Z` — **Riley Brooks**: docs: Add ADR for JWT session strategy for multi-tenant path
- `2023-05-01T14:30:40Z` — **Riley Brooks**: feat: Add JWT access token issuance in API gateway
- `2023-05-01T14:56:36Z` — **Noah Okonkwo**: Fix department soft-delete filtering for multi-tenant path
- `2023-05-01T15:19:06Z` — **Diego Alvarez**: Add initial Prisma schema for organizations behind feature flag
- `2023-05-01T15:40:14Z` — **Priya Nair**: Add RBAC deny-path coverage after incident review
- `2023-05-01T15:45:29Z` — **Priya Nair**: chore: Adjust CI cache keys for node modules in API gateway
- `2023-05-01T17:20:48Z` — **Marcus Webb**: Add unit tests for password hashing helpers for multi-tenant path
