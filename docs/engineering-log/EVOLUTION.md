# Getero Engineering Evolution Log (rolling window)

> Simulated educational timeline. See README educational notice.

Progress: 1398 / 37897

- `2022-09-08T13:15:35Z` — **Theo Martin**: Upgrade TypeScript toolchain behind feature flag
- `2022-09-08T13:36:20Z` — **Jonah Blake**: security: Rotate default JWT secrets in examples only across packages
- `2022-09-08T15:58:34Z` — **Marcus Webb**: Add user authentication registration endpoint
- `2022-09-08T16:03:31Z` — **Riley Brooks**: Fix invite token expiry timezone bug
- `2022-09-08T16:11:13Z` — **Riley Brooks**: Sync .env.example with new auth vars (#2363)
- `2022-09-08T16:55:35Z` — **Sofia Park**: feat: Add Next.js app shell and routing across packages
- `2022-09-08T17:11:03Z` — **Noah Okonkwo**: test: Add auth login happy-path test
- `2022-09-08T17:34:29Z` — **Grace Osei**: Adjust CI cache keys for node modules
- `2022-09-08T18:09:56Z` — **Marcus Webb**: perf: Cache permission sets in request context (#2367)
- `2022-09-08T18:32:08Z` — **Marcus Webb**: fix: Fix missing index on audit_logs.created_at after incident review
- `2022-09-08T19:36:23Z` — **Theo Martin**: fix: Fix JWT expiry skew between api nodes in API gateway
- `2022-09-08T19:40:44Z` — **Jonah Blake**: fix: Fix session refresh race on concurrent tabs
- `2022-09-08T20:36:08Z` — **Noah Okonkwo**: test: Add RBAC deny-path coverage (#2371)
- `2022-09-08T21:49:11Z` — **Leo Petrov**: refactor: Refactor auth service into modular handlers for multi-tenant path
- `2022-09-08T22:48:32Z` — **Elena Rossi**: test: Add auth login happy-path test
- `2022-09-08T23:37:53Z` — **Sofia Park**: refactor: Refactor auth service into modular handlers with better error codes
- `2022-09-09T03:20:25Z` — **Priya Nair**: feat: Add environment config validation with zod
- `2022-09-09T06:06:46Z` — **Noah Okonkwo**: Add refresh token rotation scaffold across packages
- `2022-09-09T07:05:31Z` — **Marcus Webb**: Document multi-tenancy isolation rules across packages
- `2022-09-09T07:30:20Z` — **Amira Hassan**: chore: Adjust CI cache keys for node modules with better error codes
- `2022-09-09T07:45:12Z` — **Amira Hassan**: Add integration test for health endpoints in API gateway
- `2022-09-09T09:37:41Z` — **Noah Okonkwo**: chore: Pin pnpm workspace package versions for multi-tenant path
- `2022-09-09T09:53:04Z` — **Jonah Blake**: Add RBAC deny-path coverage behind feature flag
- `2022-09-09T10:00:18Z` — **Sofia Park**: Reduce N+1 on team member listing after incident review
- `2022-09-09T10:10:44Z` — **Marcus Webb**: Fix password hash comparison timing leak path after incident review
- `2022-09-09T10:59:16Z` — **Noah Okonkwo**: Fix prisma client singleton hot-reload leak
- `2022-09-09T11:16:18Z` — **Riley Brooks**: Fix invite token expiry timezone bug
- `2022-09-09T12:34:17Z` — **Kai Nakamura**: Add tenant context resolver from JWT claims for multi-tenant path
- `2022-09-09T12:52:46Z` — **Hannah Lind**: perf: Optimize organization membership lookup for multi-tenant path
- `2022-09-09T13:34:41Z` — **Diego Alvarez**: fix: Fix department soft-delete filtering
- `2022-09-09T13:45:17Z` — **Diego Alvarez**: Cache permission sets in request context
- `2022-09-09T15:12:31Z` — **Leo Petrov**: feat: Add JWT access token issuance behind feature flag
- `2022-09-09T16:19:26Z` — **Diego Alvarez**: feat: Add JWT access token issuance for multi-tenant path
- `2022-09-09T17:27:18Z` — **Diego Alvarez**: fix: Fix organizationId null on first login
- `2022-09-09T17:40:24Z` — **Theo Martin**: docs: Add ADR for JWT session strategy across packages
- `2022-09-09T17:41:37Z` — **Theo Martin**: feat: Add PostgreSQL docker compose service
- `2022-09-09T17:48:51Z` — **Noah Okonkwo**: fix: Fix unique email constraint across tenants (#2395)
- `2022-09-09T18:02:11Z` — **Ava Chen**: feat: Add team membership association table in API gateway
- `2022-09-09T20:30:21Z` — **Hannah Lind**: fix: Fix password hash comparison timing leak path
- `2022-09-09T23:29:43Z` — **Priya Nair**: test: Add auth login happy-path test for multi-tenant path
