# Getero Engineering Evolution Log (rolling window)

> Simulated educational timeline. See README educational notice.

Progress: 7531 / 37897

- `2023-04-28T18:20:09Z` — **Priya Nair**: Fix unique email constraint across tenants after incident review
- `2023-04-28T18:36:17Z` — **Riley Brooks**: test: Add organization isolation query tests after incident review
- `2023-04-28T18:54:15Z` — **Theo Martin**: fix: Fix password hash comparison timing leak path
- `2023-04-28T19:56:34Z` — **Amira Hassan**: feat: Add tenant context resolver from JWT claims
- `2023-04-28T19:58:05Z` — **Diego Alvarez**: perf: Reduce N+1 on team member listing
- `2023-04-28T20:05:44Z` — **Hannah Lind**: Refactor tenant middleware shared helper behind feature flag
- `2023-04-28T20:26:29Z` — **Hannah Lind**: Extract pagination utility for list endpoints for multi-tenant path
- `2023-04-28T22:23:07Z` — **Sofia Park**: fix: Fix prisma client singleton hot-reload leak (#8499)
- `2023-04-29T03:47:09Z` — **Sofia Park**: Add organization isolation query tests (#8500)
- `2023-04-29T08:24:55Z` — **Sofia Park**: Add organization create/list API across packages
- `2023-04-29T09:15:30Z` — **Leo Petrov**: Sync .env.example with new auth vars with better error codes
- `2023-04-29T11:06:48Z` — **Sofia Park**: Add auth login happy-path test for multi-tenant path
- `2023-04-29T11:34:54Z` — **Kai Nakamura**: perf: Optimize organization membership lookup
- `2023-04-29T12:17:29Z` — **Theo Martin**: fix: Fix missing index on audit_logs.created_at across packages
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
