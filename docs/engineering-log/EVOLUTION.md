# Getero Engineering Evolution Log (rolling window)

> Simulated educational timeline. See README educational notice.

Progress: 3218 / 37897

- `2022-11-16T19:47:05Z` — **Diego Alvarez**: refactor: Simplify organization repository queries for multi-tenant path
- `2022-11-16T20:54:05Z` — **Priya Nair**: security: Add rate limiting to auth endpoints for multi-tenant path
- `2022-11-16T22:08:35Z` — **Jonah Blake**: feat: Add login page and auth form validation
- `2022-11-16T22:13:59Z` — **Priya Nair**: Fix prisma client singleton hot-reload leak with better error codes
- `2022-11-16T22:40:34Z` — **Sofia Park**: Add prettier and editorconfig defaults
- `2022-11-16T22:55:12Z` — **Sofia Park**: fix: Fix invite token expiry timezone bug for multi-tenant path
- `2022-11-16T23:23:27Z` — **Theo Martin**: fix: Fix session refresh race on concurrent tabs (#4185)
- `2022-11-17T03:07:47Z` — **Jonah Blake**: test: Add auth login happy-path test
- `2022-11-17T03:07:54Z` — **Marcus Webb**: refactor: Restructure packages shared types layout
- `2022-11-17T03:30:44Z` — **Amira Hassan**: feat: Add department model and CRUD routes across packages
- `2022-11-17T04:30:49Z` — **Noah Okonkwo**: fix: Fix password hash comparison timing leak path
- `2022-11-17T07:39:05Z` — **Grace Osei**: Fix invite token expiry timezone bug after incident review
- `2022-11-17T07:44:04Z` — **Elena Rossi**: Document architecture decision for monorepo
- `2022-11-17T07:58:46Z` — **Elena Rossi**: Add auth login happy-path test behind feature flag
- `2022-11-17T08:19:03Z` — **Grace Osei**: Fix missing index on audit_logs.created_at across packages
- `2022-11-17T08:48:38Z` — **Noah Okonkwo**: Add structured logging with request ids
- `2022-11-17T09:20:59Z` — **Noah Okonkwo**: Fix department soft-delete filtering
- `2022-11-17T10:19:03Z` — **Diego Alvarez**: Fix unique email constraint across tenants
- `2022-11-17T10:23:30Z` — **Grace Osei**: Fix CORS credentials for local web origin
- `2022-11-17T10:53:49Z` — **Elena Rossi**: Add team membership association table
- `2022-11-17T11:50:30Z` — **Hannah Lind**: feat: Add Next.js app shell and routing after incident review
- `2022-11-17T11:58:39Z` — **Theo Martin**: feat: Add user authentication registration endpoint
- `2022-11-17T12:47:16Z` — **Sofia Park**: feat: Add organization create/list API in API gateway
- `2022-11-17T12:57:47Z` — **Grace Osei**: Add monorepo workspace bootstrap across packages
- `2022-11-17T13:18:39Z` — **Amira Hassan**: chore: Upgrade TypeScript toolchain in API gateway
- `2022-11-17T14:13:30Z` — **Riley Brooks**: Refactor tenant middleware shared helper
- `2022-11-17T15:34:18Z` — **Ava Chen**: refactor: Restructure packages shared types layout (#4205)
- `2022-11-17T15:36:32Z` — **Priya Nair**: Add organization isolation query tests in API gateway
- `2022-11-17T15:46:57Z` — **Amira Hassan**: Fix organizationId null on first login in API gateway
- `2022-11-17T15:53:22Z` — **Leo Petrov**: Pin pnpm workspace package versions across packages
- `2022-11-17T15:57:34Z` — **Priya Nair**: Restructure packages shared types layout
- `2022-11-17T16:56:44Z` — **Sofia Park**: Rotate default JWT secrets in examples only in API gateway
- `2022-11-17T17:13:42Z` — **Marcus Webb**: Fix CORS credentials for local web origin
- `2022-11-17T17:24:55Z` — **Marcus Webb**: Document multi-tenancy isolation rules with better error codes
- `2022-11-17T17:40:21Z` — **Elena Rossi**: fix: Fix missing index on audit_logs.created_at
- `2022-11-17T18:23:10Z` — **Sofia Park**: Add environment config validation with zod (#4214)
- `2022-11-17T19:35:01Z` — **Marcus Webb**: docs: Document multi-tenancy isolation rules (#4215)
- `2022-11-17T20:10:23Z` — **Diego Alvarez**: perf: Optimize organization membership lookup
- `2022-11-17T20:52:50Z` — **Kai Nakamura**: Fix JWT expiry skew between api nodes in API gateway
- `2022-11-17T21:46:27Z` — **Leo Petrov**: Add integration test for health endpoints with better error codes
