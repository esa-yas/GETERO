# Getero Engineering Evolution Log (rolling window)

> Simulated educational timeline. See README educational notice.

Progress: 1715 / 37897

- `2022-09-21T10:08:42Z` — **Elena Rossi**: fix: Fix invite token expiry timezone bug after incident review
- `2022-09-21T10:15:19Z` — **Hannah Lind**: Add rate limiting to auth endpoints across packages
- `2022-09-21T10:23:36Z` — **Priya Nair**: feat: Add login page and auth form validation in API gateway
- `2022-09-21T10:30:54Z` — **Leo Petrov**: Add organization create/list API for multi-tenant path
- `2022-09-21T10:44:30Z` — **Priya Nair**: chore: Pin pnpm workspace package versions across packages
- `2022-09-21T10:49:22Z` — **Grace Osei**: fix: Fix organizationId null on first login for multi-tenant path
- `2022-09-21T11:14:36Z` — **Marcus Webb**: Fix department soft-delete filtering after incident review
- `2022-09-21T11:18:45Z` — **Grace Osei**: perf: Reduce N+1 on team member listing with better error codes
- `2022-09-21T12:16:57Z` — **Riley Brooks**: refactor: Refactor auth service into modular handlers
- `2022-09-21T12:38:08Z` — **Diego Alvarez**: Add integration test for health endpoints behind feature flag
- `2022-09-21T12:42:32Z` — **Priya Nair**: Refactor tenant middleware shared helper with better error codes
- `2022-09-21T12:47:52Z` — **Theo Martin**: Add department model and CRUD routes
- `2022-09-21T13:39:39Z` — **Diego Alvarez**: Add refresh token rotation scaffold behind feature flag
- `2022-09-21T14:08:14Z` — **Noah Okonkwo**: docs: Document multi-tenancy isolation rules
- `2022-09-21T14:16:20Z` — **Riley Brooks**: Pin pnpm workspace package versions
- `2022-09-21T14:42:31Z` — **Elena Rossi**: refactor: Extract pagination utility for list endpoints for multi-tenant path
- `2022-09-21T15:04:48Z` — **Diego Alvarez**: feat: Add audit log table and write helper
- `2022-09-21T15:31:53Z` — **Riley Brooks**: feat: Add PostgreSQL docker compose service
- `2022-09-21T17:19:31Z` — **Riley Brooks**: refactor: Simplify organization repository queries across packages
- `2022-09-21T18:46:49Z` — **Hannah Lind**: fix: Fix organizationId null on first login with better error codes
- `2022-09-21T18:53:45Z` — **Grace Osei**: fix: Fix password hash comparison timing leak path behind feature flag
- `2022-09-21T20:26:55Z` — **Marcus Webb**: Harden password policy validation across packages
- `2022-09-21T20:36:08Z` — **Marcus Webb**: Restructure packages shared types layout
- `2022-09-21T20:47:59Z` — **Marcus Webb**: perf: Optimize organization membership lookup after incident review
- `2022-09-21T22:20:09Z` — **Leo Petrov**: Fix session refresh race on concurrent tabs across packages
- `2022-09-21T23:01:03Z` — **Leo Petrov**: test: Add auth login happy-path test
- `2022-09-22T00:15:22Z` — **Amira Hassan**: feat: Add monorepo workspace bootstrap across packages
- `2022-09-22T00:32:17Z` — **Riley Brooks**: docs: Add ADR for JWT session strategy after incident review
- `2022-09-22T04:01:09Z` — **Diego Alvarez**: chore: Add prettier and editorconfig defaults
- `2022-09-22T04:52:46Z` — **Jonah Blake**: feat: Add PostgreSQL docker compose service across packages
- `2022-09-22T07:36:45Z` — **Diego Alvarez**: Add rate limiting to auth endpoints for multi-tenant path
- `2022-09-22T07:45:27Z` — **Jonah Blake**: Add structured logging with request ids
- `2022-09-22T08:31:44Z` — **Diego Alvarez**: fix: Fix missing index on audit_logs.created_at across packages
- `2022-09-22T08:38:40Z` — **Grace Osei**: Add OpenAPI swagger plugin registration
- `2022-09-22T09:17:16Z` — **Ava Chen**: Refactor tenant middleware shared helper
- `2022-09-22T09:34:48Z` — **Grace Osei**: docs: Clarify local development bootstrap steps in API gateway
- `2022-09-22T09:58:04Z` — **Riley Brooks**: chore: Sync .env.example with new auth vars
- `2022-09-22T10:42:28Z` — **Diego Alvarez**: feat: Add structured logging with request ids (#2713)
- `2022-09-22T11:20:04Z` — **Theo Martin**: Optimize organization membership lookup in API gateway
- `2022-09-22T11:24:48Z` — **Priya Nair**: security: Rotate default JWT secrets in examples only after incident review
