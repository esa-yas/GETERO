# Getero Engineering Evolution Log (rolling window)

> Simulated educational timeline. See README educational notice.

Progress: 8699 / 37897

- `2023-06-14T18:03:09Z` — **Diego Alvarez**: Fix unique email constraint across tenants across packages
- `2023-06-14T18:32:29Z` — **Sofia Park**: Refactor error response envelope format for multi-tenant path
- `2023-06-14T18:52:08Z` — **Kai Nakamura**: Fix prisma client singleton hot-reload leak in API gateway
- `2023-06-14T18:55:32Z` — **Noah Okonkwo**: Document multi-tenancy isolation rules across packages
- `2023-06-14T19:17:44Z` — **Leo Petrov**: Add initial Prisma schema for organizations behind feature flag
- `2023-06-14T19:31:33Z` — **Leo Petrov**: perf: Reduce N+1 on team member listing (#9665)
- `2023-06-14T19:31:57Z` — **Amira Hassan**: Optimize organization membership lookup across packages
- `2023-06-14T20:04:46Z` — **Jonah Blake**: Add RBAC deny-path coverage for multi-tenant path
- `2023-06-14T23:13:08Z` — **Sofia Park**: test: Add organization isolation query tests with better error codes
- `2023-06-15T00:22:25Z` — **Amira Hassan**: chore: Adjust CI cache keys for node modules behind feature flag
- `2023-06-15T01:47:38Z` — **Marcus Webb**: chore: Upgrade TypeScript toolchain after incident review
- `2023-06-15T02:04:38Z` — **Diego Alvarez**: fix: Fix unique email constraint across tenants in API gateway
- `2023-06-15T04:22:50Z` — **Diego Alvarez**: Add unit tests for password hashing helpers after incident review
- `2023-06-15T07:25:44Z` — **Jonah Blake**: Add RBAC middleware for protected routes in API gateway
- `2023-06-15T08:03:05Z` — **Jonah Blake**: chore: Pin pnpm workspace package versions after incident review
- `2023-06-15T09:22:15Z` — **Amira Hassan**: fix: Fix JWT expiry skew between api nodes across packages
- `2023-06-15T09:24:58Z` — **Noah Okonkwo**: refactor: Refactor auth service into modular handlers
- `2023-06-15T09:31:22Z` — **Ava Chen**: test: Add integration test for health endpoints for multi-tenant path
- `2023-06-15T10:18:30Z` — **Noah Okonkwo**: Fix CORS credentials for local web origin across packages
- `2023-06-15T10:34:19Z` — **Hannah Lind**: refactor: Refactor tenant middleware shared helper (#9679)
- `2023-06-15T11:49:42Z` — **Kai Nakamura**: Fix missing index on audit_logs.created_at
- `2023-06-15T11:56:20Z` — **Grace Osei**: chore: Sync .env.example with new auth vars behind feature flag
- `2023-06-15T12:10:21Z` — **Sofia Park**: fix: Fix session refresh race on concurrent tabs
- `2023-06-15T12:14:47Z` — **Sofia Park**: fix: Fix CORS credentials for local web origin after incident review
- `2023-06-15T12:48:39Z` — **Amira Hassan**: Add health check endpoints for API across packages
- `2023-06-15T13:46:59Z` — **Sofia Park**: Add monorepo workspace bootstrap across packages
- `2023-06-15T14:02:20Z` — **Sofia Park**: Add organization isolation query tests behind feature flag
- `2023-06-15T14:44:58Z` — **Hannah Lind**: docs: Document architecture decision for monorepo behind feature flag
- `2023-06-15T16:06:59Z` — **Diego Alvarez**: Refactor error response envelope format in API gateway
- `2023-06-15T16:55:03Z` — **Ava Chen**: fix: Fix CORS credentials for local web origin
- `2023-06-15T17:09:04Z` — **Priya Nair**: feat: Add login page and auth form validation with better error codes
- `2023-06-15T18:15:02Z` — **Noah Okonkwo**: feat: Add Next.js app shell and routing
- `2023-06-15T18:39:01Z` — **Noah Okonkwo**: refactor: Extract pagination utility for list endpoints across packages
- `2023-06-15T18:48:54Z` — **Amira Hassan**: Add unit tests for password hashing helpers
- `2023-06-15T18:49:43Z` — **Diego Alvarez**: Add organization isolation query tests
- `2023-06-15T18:56:42Z` — **Diego Alvarez**: Fix missing index on audit_logs.created_at
- `2023-06-15T19:19:25Z` — **Leo Petrov**: Add team membership association table after incident review
- `2023-06-15T19:34:54Z` — **Leo Petrov**: feat: Add OpenAPI swagger plugin registration
- `2023-06-15T22:33:31Z` — **Riley Brooks**: Add composite index on users.email for multi-tenant path
- `2023-06-15T22:38:09Z` — **Jonah Blake**: Document architecture decision for monorepo in API gateway
