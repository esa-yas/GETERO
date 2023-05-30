# Getero Engineering Evolution Log (rolling window)

> Simulated educational timeline. See README educational notice.

Progress: 8250 / 37897

- `2023-05-29T02:01:35Z` — **Diego Alvarez**: refactor: Refactor error response envelope format for multi-tenant path
- `2023-05-29T03:39:29Z` — **Grace Osei**: feat: Add user authentication registration endpoint for multi-tenant path
- `2023-05-29T04:29:09Z` — **Jonah Blake**: Refactor auth service into modular handlers for multi-tenant path
- `2023-05-29T04:34:40Z` — **Jonah Blake**: docs: Clarify local development bootstrap steps after incident review
- `2023-05-29T07:54:47Z` — **Sofia Park**: fix: Fix prisma client singleton hot-reload leak for multi-tenant path
- `2023-05-29T08:17:30Z` — **Sofia Park**: feat: Add department model and CRUD routes behind feature flag
- `2023-05-29T08:44:17Z` — **Sofia Park**: security: Add rate limiting to auth endpoints across packages
- `2023-05-29T09:14:13Z` — **Kai Nakamura**: fix: Fix department soft-delete filtering
- `2023-05-29T09:37:41Z` — **Priya Nair**: Refactor error response envelope format for multi-tenant path
- `2023-05-29T10:07:56Z` — **Noah Okonkwo**: feat: Add organization create/list API behind feature flag
- `2023-05-29T11:58:12Z` — **Noah Okonkwo**: Fix JWT expiry skew between api nodes
- `2023-05-29T12:56:44Z` — **Diego Alvarez**: fix: Fix missing index on audit_logs.created_at
- `2023-05-29T13:08:25Z` — **Diego Alvarez**: fix: Fix CORS credentials for local web origin with better error codes
- `2023-05-29T13:11:28Z` — **Riley Brooks**: perf: Cache permission sets in request context (#9224)
- `2023-05-29T13:21:05Z` — **Leo Petrov**: Add PostgreSQL docker compose service after incident review
- `2023-05-29T13:30:41Z` — **Theo Martin**: Add auth login happy-path test
- `2023-05-29T14:57:13Z` — **Diego Alvarez**: Add organization isolation query tests after incident review
- `2023-05-29T15:20:56Z` — **Leo Petrov**: fix: Fix unique email constraint across tenants
- `2023-05-29T15:57:06Z` — **Diego Alvarez**: feat: Add JWT access token issuance behind feature flag
- `2023-05-29T15:59:41Z` — **Sofia Park**: perf: Cache permission sets in request context
- `2023-05-29T16:49:13Z` — **Sofia Park**: Refactor tenant middleware shared helper
- `2023-05-29T17:45:00Z` — **Sofia Park**: refactor: Simplify organization repository queries after incident review
- `2023-05-29T18:23:55Z` — **Sofia Park**: Add department model and CRUD routes
- `2023-05-29T19:01:28Z` — **Priya Nair**: perf: Optimize organization membership lookup in API gateway
- `2023-05-29T19:16:47Z` — **Kai Nakamura**: feat: Add tenant context resolver from JWT claims across packages
- `2023-05-29T19:59:57Z` — **Kai Nakamura**: docs: Add ADR for JWT session strategy
- `2023-05-29T20:25:45Z` — **Leo Petrov**: Fix JWT expiry skew between api nodes
- `2023-05-29T21:51:14Z` — **Theo Martin**: feat: Add role and permission seed data (#9238)
- `2023-05-30T01:27:02Z` — **Riley Brooks**: docs: Document architecture decision for monorepo
- `2023-05-30T02:46:31Z` — **Hannah Lind**: feat: Add Next.js app shell and routing for multi-tenant path
- `2023-05-30T04:16:17Z` — **Jonah Blake**: Document architecture decision for monorepo
- `2023-05-30T04:21:03Z` — **Theo Martin**: docs: Clarify local development bootstrap steps behind feature flag
- `2023-05-30T04:43:00Z` — **Amira Hassan**: Add RBAC middleware for protected routes after incident review
- `2023-05-30T04:51:43Z` — **Amira Hassan**: Add unit tests for password hashing helpers across packages
- `2023-05-30T05:53:58Z` — **Amira Hassan**: Restructure packages shared types layout after incident review
- `2023-05-30T06:29:18Z` — **Theo Martin**: feat: Add login page and auth form validation
- `2023-05-30T07:33:55Z` — **Hannah Lind**: test: Add auth login happy-path test (#9247)
- `2023-05-30T07:36:50Z` — **Hannah Lind**: test: Add RBAC deny-path coverage behind feature flag
- `2023-05-30T09:46:36Z` — **Riley Brooks**: fix: Fix CORS credentials for local web origin for multi-tenant path
- `2023-05-30T09:53:19Z` — **Jonah Blake**: docs: Document architecture decision for monorepo (#9250)
