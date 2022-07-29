# Getero Engineering Evolution Log (rolling window)

> Simulated educational timeline. See README educational notice.

Progress: 296 / 37897

- `2022-07-28T00:25:12Z` — **Diego Alvarez**: perf: Optimize organization membership lookup behind feature flag
- `2022-07-28T03:35:00Z` — **Jonah Blake**: perf: Cache permission sets in request context with better error codes
- `2022-07-28T05:32:49Z` — **Diego Alvarez**: Add auth login happy-path test in API gateway
- `2022-07-28T05:47:42Z` — **Leo Petrov**: feat: Add audit log table and write helper
- `2022-07-28T07:09:21Z` — **Jonah Blake**: feat: Add initial Prisma schema for organizations
- `2022-07-28T07:13:55Z` — **Diego Alvarez**: Add structured logging with request ids across packages
- `2022-07-28T07:27:32Z` — **Theo Martin**: refactor: Refactor error response envelope format
- `2022-07-28T07:36:15Z` — **Theo Martin**: feat: Add RBAC middleware for protected routes behind feature flag
- `2022-07-28T08:42:13Z` — **Diego Alvarez**: Adjust CI cache keys for node modules behind feature flag
- `2022-07-28T08:51:25Z` — **Jonah Blake**: Add structured logging with request ids for multi-tenant path
- `2022-07-28T09:43:37Z` — **Jonah Blake**: docs: Document architecture decision for monorepo
- `2022-07-28T09:44:09Z` — **Jonah Blake**: fix: Fix JWT expiry skew between api nodes
- `2022-07-28T09:55:33Z` — **Hannah Lind**: Add auth login happy-path test
- `2022-07-28T10:15:23Z` — **Sofia Park**: Adjust CI cache keys for node modules with better error codes
- `2022-07-28T10:33:56Z` — **Grace Osei**: refactor: Refactor tenant middleware shared helper behind feature flag
- `2022-07-28T11:01:38Z` — **Priya Nair**: Upgrade TypeScript toolchain behind feature flag
- `2022-07-28T11:08:16Z` — **Leo Petrov**: Add composite index on users.email
- `2022-07-28T11:15:18Z` — **Elena Rossi**: Add team membership association table
- `2022-07-28T12:23:21Z` — **Amira Hassan**: feat: Add PostgreSQL docker compose service after incident review
- `2022-07-28T14:05:21Z` — **Grace Osei**: fix: Fix organizationId null on first login
- `2022-07-28T14:13:39Z` — **Theo Martin**: feat: Add login page and auth form validation behind feature flag
- `2022-07-28T14:26:50Z` — **Sofia Park**: chore: Upgrade TypeScript toolchain in API gateway
- `2022-07-28T15:09:45Z` — **Noah Okonkwo**: refactor: Refactor auth service into modular handlers in API gateway
- `2022-07-28T15:43:27Z` — **Elena Rossi**: security: Rotate default JWT secrets in examples only
- `2022-07-28T15:46:36Z` — **Jonah Blake**: Fix CORS credentials for local web origin
- `2022-07-28T15:51:35Z` — **Marcus Webb**: Sync .env.example with new auth vars after incident review
- `2022-07-28T16:43:14Z` — **Kai Nakamura**: feat: Add structured logging with request ids for multi-tenant path
- `2022-07-28T17:26:36Z` — **Leo Petrov**: Add ADR for JWT session strategy across packages
- `2022-07-28T18:19:15Z` — **Leo Petrov**: Fix missing index on audit_logs.created_at behind feature flag
- `2022-07-28T18:56:14Z` — **Hannah Lind**: Fix session refresh race on concurrent tabs
- `2022-07-28T19:19:51Z` — **Noah Okonkwo**: Add PostgreSQL docker compose service for multi-tenant path
- `2022-07-28T20:42:53Z` — **Theo Martin**: fix: Fix prisma client singleton hot-reload leak behind feature flag
- `2022-07-28T21:43:57Z` — **Noah Okonkwo**: Add unit tests for password hashing helpers after incident review
- `2022-07-29T00:20:38Z` — **Amira Hassan**: Add tenant context resolver from JWT claims across packages
- `2022-07-29T02:42:25Z` — **Jonah Blake**: fix: Fix prisma client singleton hot-reload leak
- `2022-07-29T03:39:11Z` — **Jonah Blake**: fix: Fix prisma client singleton hot-reload leak across packages
- `2022-07-29T04:37:24Z` — **Ava Chen**: security: Add rate limiting to auth endpoints (#1293)
- `2022-07-29T06:41:15Z` — **Riley Brooks**: Fix missing index on audit_logs.created_at with better error codes
- `2022-07-29T06:46:54Z` — **Diego Alvarez**: Add team membership association table after incident review
- `2022-07-29T08:12:03Z` — **Noah Okonkwo**: test: Add RBAC deny-path coverage
