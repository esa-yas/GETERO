# Getero Engineering Evolution Log (rolling window)

> Simulated educational timeline. See README educational notice.

Progress: 1538 / 37897

- `2022-09-14T23:05:05Z` — **Diego Alvarez**: Add PostgreSQL docker compose service for multi-tenant path
- `2022-09-15T03:07:38Z` — **Diego Alvarez**: Fix missing index on audit_logs.created_at for multi-tenant path
- `2022-09-15T04:52:57Z` — **Diego Alvarez**: Add Next.js app shell and routing for multi-tenant path
- `2022-09-15T06:37:36Z` — **Sofia Park**: Add integration test for health endpoints across packages
- `2022-09-15T07:22:16Z` — **Priya Nair**: security: Harden password policy validation (#2503)
- `2022-09-15T07:43:30Z` — **Sofia Park**: Pin pnpm workspace package versions behind feature flag
- `2022-09-15T07:45:52Z` — **Priya Nair**: feat: Add health check endpoints for API
- `2022-09-15T07:54:00Z` — **Jonah Blake**: Add unit tests for password hashing helpers in API gateway
- `2022-09-15T08:35:28Z` — **Marcus Webb**: fix: Fix organizationId null on first login
- `2022-09-15T08:36:27Z` — **Riley Brooks**: Add user authentication registration endpoint
- `2022-09-15T09:14:39Z` — **Amira Hassan**: test: Add unit tests for password hashing helpers for multi-tenant path
- `2022-09-15T09:53:10Z` — **Noah Okonkwo**: refactor: Simplify organization repository queries
- `2022-09-15T10:29:51Z` — **Ava Chen**: Add organization create/list API (#2511)
- `2022-09-15T11:02:08Z` — **Theo Martin**: Add OpenAPI swagger plugin registration for multi-tenant path
- `2022-09-15T12:19:24Z` — **Kai Nakamura**: fix: Fix password hash comparison timing leak path behind feature flag
- `2022-09-15T12:46:31Z` — **Kai Nakamura**: Fix unique email constraint across tenants in API gateway
- `2022-09-15T12:48:05Z` — **Kai Nakamura**: chore: Pin pnpm workspace package versions across packages
- `2022-09-15T12:49:44Z` — **Kai Nakamura**: Add auth login happy-path test
- `2022-09-15T14:41:31Z` — **Elena Rossi**: refactor: Refactor auth service into modular handlers
- `2022-09-15T14:58:56Z` — **Leo Petrov**: fix: Fix organizationId null on first login across packages
- `2022-09-15T15:36:10Z` — **Priya Nair**: feat: Add JWT access token issuance for multi-tenant path
- `2022-09-15T16:03:16Z` — **Hannah Lind**: Add audit log table and write helper across packages
- `2022-09-15T16:39:38Z` — **Ava Chen**: Document architecture decision for monorepo
- `2022-09-15T16:49:23Z` — **Riley Brooks**: fix: Fix CORS credentials for local web origin with better error codes
- `2022-09-15T17:40:27Z` — **Leo Petrov**: Restructure packages shared types layout
- `2022-09-15T18:02:49Z` — **Amira Hassan**: Fix department soft-delete filtering
- `2022-09-15T18:42:40Z` — **Riley Brooks**: fix: Fix JWT expiry skew between api nodes behind feature flag
- `2022-09-15T19:10:21Z` — **Sofia Park**: perf: Optimize organization membership lookup for multi-tenant path
- `2022-09-15T19:24:22Z` — **Priya Nair**: test: Add RBAC deny-path coverage after incident review
- `2022-09-15T19:41:43Z` — **Elena Rossi**: perf: Reduce N+1 on team member listing after incident review
- `2022-09-15T19:43:52Z` — **Amira Hassan**: security: Enforce helmet security headers on API
- `2022-09-15T19:53:52Z` — **Amira Hassan**: Upgrade TypeScript toolchain
- `2022-09-15T20:31:19Z` — **Riley Brooks**: Update contributing guidelines for API modules with better error codes
- `2022-09-15T20:58:33Z` — **Leo Petrov**: docs: Update contributing guidelines for API modules across packages
- `2022-09-15T23:13:58Z` — **Kai Nakamura**: Add activity tracking event emitter behind feature flag
- `2022-09-16T01:30:24Z` — **Riley Brooks**: docs: Clarify local development bootstrap steps
- `2022-09-16T07:32:21Z` — **Riley Brooks**: security: Sanitize error messages in production mode in API gateway
- `2022-09-16T07:39:58Z` — **Leo Petrov**: perf: Reduce N+1 on team member listing behind feature flag
- `2022-09-16T09:05:20Z` — **Riley Brooks**: test: Add organization isolation query tests
- `2022-09-16T10:23:40Z` — **Marcus Webb**: Rotate default JWT secrets in examples only with better error codes
