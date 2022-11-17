# Getero Engineering Evolution Log (rolling window)

> Simulated educational timeline. See README educational notice.

Progress: 3202 / 37897

- `2022-11-16T10:28:04Z` — **Kai Nakamura**: security: Add rate limiting to auth endpoints for multi-tenant path
- `2022-11-16T10:44:39Z` — **Ava Chen**: Add rate limiting to auth endpoints
- `2022-11-16T11:48:16Z` — **Elena Rossi**: test: Add RBAC deny-path coverage across packages
- `2022-11-16T12:14:08Z` — **Marcus Webb**: test: Add auth login happy-path test for multi-tenant path
- `2022-11-16T12:17:45Z` — **Priya Nair**: Add department model and CRUD routes across packages
- `2022-11-16T12:35:28Z` — **Leo Petrov**: perf: Cache permission sets in request context for multi-tenant path
- `2022-11-16T12:58:48Z` — **Leo Petrov**: Fix organizationId null on first login
- `2022-11-16T13:48:40Z` — **Leo Petrov**: feat: Add user authentication registration endpoint for multi-tenant path
- `2022-11-16T13:53:10Z` — **Noah Okonkwo**: docs: Document architecture decision for monorepo behind feature flag
- `2022-11-16T14:50:37Z` — **Noah Okonkwo**: Update contributing guidelines for API modules
- `2022-11-16T15:16:39Z` — **Riley Brooks**: Add Next.js app shell and routing across packages
- `2022-11-16T15:55:02Z` — **Kai Nakamura**: Add organization create/list API
- `2022-11-16T16:09:06Z` — **Ava Chen**: Add login page and auth form validation
- `2022-11-16T16:47:54Z` — **Kai Nakamura**: test: Add organization isolation query tests
- `2022-11-16T17:01:40Z` — **Noah Okonkwo**: Add JWT access token issuance
- `2022-11-16T18:37:07Z` — **Diego Alvarez**: chore: Sync .env.example with new auth vars (#4178)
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
