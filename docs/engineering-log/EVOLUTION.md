# Getero Engineering Evolution Log (rolling window)

> Simulated educational timeline. See README educational notice.

Progress: 3741 / 37897

- `2022-12-05T18:40:18Z` — **Diego Alvarez**: fix: Fix session refresh race on concurrent tabs for multi-tenant path
- `2022-12-05T18:43:54Z` — **Diego Alvarez**: perf: Reduce N+1 on team member listing
- `2022-12-05T18:44:00Z` — **Riley Brooks**: feat: Add refresh token rotation scaffold after incident review
- `2022-12-05T19:23:24Z` — **Diego Alvarez**: fix: Fix unique email constraint across tenants
- `2022-12-05T19:47:32Z` — **Leo Petrov**: Fix organizationId null on first login across packages
- `2022-12-05T20:02:40Z` — **Sofia Park**: feat: Add JWT access token issuance in API gateway
- `2022-12-05T20:30:43Z` — **Sofia Park**: feat: Add OpenAPI swagger plugin registration in API gateway
- `2022-12-05T20:40:02Z` — **Jonah Blake**: perf: Reduce N+1 on team member listing with better error codes
- `2022-12-05T20:45:30Z` — **Ava Chen**: security: Rotate default JWT secrets in examples only for multi-tenant path
- `2022-12-05T21:46:11Z` — **Grace Osei**: chore: Add prettier and editorconfig defaults behind feature flag
- `2022-12-05T23:50:06Z` — **Amira Hassan**: docs: Clarify local development bootstrap steps
- `2022-12-06T03:44:46Z` — **Noah Okonkwo**: fix: Fix missing index on audit_logs.created_at for multi-tenant path
- `2022-12-06T04:52:35Z` — **Sofia Park**: fix: Fix JWT expiry skew between api nodes for multi-tenant path
- `2022-12-06T06:21:41Z` — **Kai Nakamura**: security: Add rate limiting to auth endpoints for multi-tenant path
- `2022-12-06T06:30:06Z` — **Noah Okonkwo**: refactor: Restructure packages shared types layout
- `2022-12-06T06:49:24Z` — **Ava Chen**: Refactor error response envelope format for multi-tenant path
- `2022-12-06T06:56:26Z` — **Sofia Park**: test: Add organization isolation query tests in API gateway
- `2022-12-06T07:12:48Z` — **Riley Brooks**: Fix missing index on audit_logs.created_at in API gateway
- `2022-12-06T08:15:41Z` — **Sofia Park**: fix: Fix department soft-delete filtering
- `2022-12-06T09:31:20Z` — **Elena Rossi**: Reduce N+1 on team member listing
- `2022-12-06T10:18:38Z` — **Grace Osei**: Add health check endpoints for API
- `2022-12-06T10:36:35Z` — **Hannah Lind**: fix: Fix session refresh race on concurrent tabs (#4723)
- `2022-12-06T10:56:21Z` — **Theo Martin**: Add prettier and editorconfig defaults for multi-tenant path
- `2022-12-06T12:10:18Z` — **Theo Martin**: fix: Fix password hash comparison timing leak path
- `2022-12-06T12:46:41Z` — **Marcus Webb**: Document multi-tenancy isolation rules
- `2022-12-06T12:54:55Z` — **Grace Osei**: refactor: Simplify organization repository queries in API gateway
- `2022-12-06T13:04:40Z` — **Hannah Lind**: chore: Upgrade TypeScript toolchain with better error codes
- `2022-12-06T13:06:23Z` — **Marcus Webb**: fix: Fix prisma client singleton hot-reload leak across packages
- `2022-12-06T14:06:54Z` — **Kai Nakamura**: fix: Fix missing index on audit_logs.created_at (#4730)
- `2022-12-06T14:16:38Z` — **Riley Brooks**: feat: Add PostgreSQL docker compose service (#4731)
- `2022-12-06T14:25:24Z` — **Diego Alvarez**: feat: Add login page and auth form validation (#4732)
- `2022-12-06T14:42:36Z` — **Hannah Lind**: feat: Add health check endpoints for API across packages
- `2022-12-06T16:31:49Z` — **Marcus Webb**: fix: Fix organizationId null on first login
- `2022-12-06T16:48:32Z` — **Marcus Webb**: Add ADR for JWT session strategy
- `2022-12-06T17:07:18Z` — **Diego Alvarez**: feat: Add OpenAPI swagger plugin registration behind feature flag
- `2022-12-06T19:14:29Z` — **Kai Nakamura**: fix: Fix missing index on audit_logs.created_at across packages
- `2022-12-06T19:15:15Z` — **Theo Martin**: Fix missing index on audit_logs.created_at
- `2022-12-06T19:26:34Z` — **Theo Martin**: feat: Add login page and auth form validation
- `2022-12-06T19:46:14Z` — **Hannah Lind**: refactor: Refactor auth service into modular handlers in API gateway
- `2022-12-06T19:49:00Z` — **Riley Brooks**: feat: Add audit log table and write helper in API gateway
