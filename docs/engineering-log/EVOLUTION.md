# Getero Engineering Evolution Log (rolling window)

> Simulated educational timeline. See README educational notice.

Progress: 6058 / 37897

- `2023-03-03T00:11:40Z` — **Jonah Blake**: docs: Add ADR for JWT session strategy after incident review
- `2023-03-03T00:16:39Z` — **Diego Alvarez**: fix: Fix missing index on audit_logs.created_at
- `2023-03-03T03:38:13Z` — **Diego Alvarez**: test: Add organization isolation query tests
- `2023-03-03T07:26:58Z` — **Diego Alvarez**: Reduce N+1 on team member listing behind feature flag
- `2023-03-03T07:37:39Z` — **Elena Rossi**: docs: Add ADR for JWT session strategy with better error codes
- `2023-03-03T08:05:37Z` — **Leo Petrov**: fix: Fix unique email constraint across tenants
- `2023-03-03T08:12:35Z` — **Theo Martin**: perf: Optimize organization membership lookup after incident review
- `2023-03-03T08:42:06Z` — **Noah Okonkwo**: feat: Add activity tracking event emitter for multi-tenant path
- `2023-03-03T08:47:54Z` — **Kai Nakamura**: Add PostgreSQL docker compose service
- `2023-03-03T08:52:23Z` — **Kai Nakamura**: Extract pagination utility for list endpoints (#7028)
- `2023-03-03T08:56:33Z` — **Theo Martin**: fix: Fix invite token expiry timezone bug after incident review
- `2023-03-03T08:58:51Z` — **Marcus Webb**: Enforce helmet security headers on API
- `2023-03-03T09:19:55Z` — **Elena Rossi**: feat: Add tenant context resolver from JWT claims with better error codes
- `2023-03-03T09:47:26Z` — **Grace Osei**: Fix invite token expiry timezone bug after incident review
- `2023-03-03T10:00:12Z` — **Elena Rossi**: Fix session refresh race on concurrent tabs
- `2023-03-03T11:07:25Z` — **Leo Petrov**: Pin pnpm workspace package versions across packages
- `2023-03-03T11:50:33Z` — **Riley Brooks**: Fix CORS credentials for local web origin
- `2023-03-03T12:50:06Z` — **Jonah Blake**: Pin pnpm workspace package versions
- `2023-03-03T13:33:16Z` — **Jonah Blake**: feat: Add monorepo workspace bootstrap in API gateway
- `2023-03-03T13:43:36Z` — **Sofia Park**: perf: Cache permission sets in request context in API gateway
- `2023-03-03T14:46:16Z` — **Sofia Park**: Refactor error response envelope format
- `2023-03-03T15:54:29Z` — **Priya Nair**: fix: Fix JWT expiry skew between api nodes (#7040)
- `2023-03-03T16:14:19Z` — **Elena Rossi**: Add department model and CRUD routes behind feature flag
- `2023-03-03T16:28:22Z` — **Theo Martin**: Simplify organization repository queries with better error codes
- `2023-03-03T16:51:47Z` — **Diego Alvarez**: security: Add rate limiting to auth endpoints behind feature flag
- `2023-03-03T16:56:56Z` — **Leo Petrov**: Clarify local development bootstrap steps with better error codes
- `2023-03-03T17:01:00Z` — **Theo Martin**: chore: Add prettier and editorconfig defaults
- `2023-03-03T17:32:53Z` — **Kai Nakamura**: Add RBAC middleware for protected routes
- `2023-03-03T17:36:27Z` — **Sofia Park**: Add Next.js app shell and routing
- `2023-03-03T17:58:33Z` — **Hannah Lind**: Reduce N+1 on team member listing in API gateway
- `2023-03-03T17:59:58Z` — **Jonah Blake**: test: Add unit tests for password hashing helpers
- `2023-03-03T18:06:53Z` — **Grace Osei**: security: Add rate limiting to auth endpoints with better error codes
- `2023-03-03T19:36:15Z` — **Sofia Park**: Add composite index on users.email behind feature flag
- `2023-03-03T20:26:49Z` — **Noah Okonkwo**: Add composite index on users.email in API gateway
- `2023-03-03T23:29:09Z` — **Leo Petrov**: Add ADR for JWT session strategy
- `2023-03-04T04:28:22Z` — **Kai Nakamura**: fix: Fix CORS credentials for local web origin
- `2023-03-04T05:21:20Z` — **Jonah Blake**: feat: Add tenant context resolver from JWT claims behind feature flag
- `2023-03-04T07:13:57Z` — **Hannah Lind**: Add audit log table and write helper
- `2023-03-04T07:24:35Z` — **Kai Nakamura**: fix: Fix department soft-delete filtering after incident review
- `2023-03-04T07:27:41Z` — **Kai Nakamura**: Add auth login happy-path test after incident review
