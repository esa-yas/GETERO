# Getero Engineering Evolution Log (rolling window)

> Simulated educational timeline. See README educational notice.

Progress: 2212 / 37897

- `2022-10-10T06:24:25Z` — **Theo Martin**: Adjust CI cache keys for node modules
- `2022-10-10T06:31:55Z` — **Noah Okonkwo**: Add role and permission seed data after incident review
- `2022-10-10T07:36:11Z` — **Noah Okonkwo**: feat: Add refresh token rotation scaffold after incident review
- `2022-10-10T08:00:12Z` — **Elena Rossi**: Add auth login happy-path test across packages
- `2022-10-10T08:38:07Z` — **Elena Rossi**: Add refresh token rotation scaffold
- `2022-10-10T08:56:24Z` — **Elena Rossi**: security: Enforce helmet security headers on API in API gateway
- `2022-10-10T09:42:32Z` — **Theo Martin**: test: Add auth login happy-path test
- `2022-10-10T11:22:28Z` — **Amira Hassan**: perf: Optimize organization membership lookup
- `2022-10-10T11:54:54Z` — **Priya Nair**: feat: Add monorepo workspace bootstrap
- `2022-10-10T12:00:58Z` — **Grace Osei**: perf: Add composite index on users.email with better error codes
- `2022-10-10T12:50:51Z` — **Ava Chen**: Fix CORS credentials for local web origin in API gateway
- `2022-10-10T13:18:20Z` — **Theo Martin**: fix: Fix missing index on audit_logs.created_at
- `2022-10-10T15:19:41Z` — **Theo Martin**: feat: Add tenant context resolver from JWT claims (#3185)
- `2022-10-10T15:40:23Z` — **Sofia Park**: Add team membership association table with better error codes
- `2022-10-10T15:58:52Z` — **Diego Alvarez**: docs: Document architecture decision for monorepo
- `2022-10-10T16:06:38Z` — **Elena Rossi**: perf: Reduce N+1 on team member listing (#3188)
- `2022-10-10T17:01:53Z` — **Diego Alvarez**: security: Enforce helmet security headers on API across packages
- `2022-10-10T17:40:46Z` — **Sofia Park**: feat: Add refresh token rotation scaffold
- `2022-10-10T19:10:07Z` — **Diego Alvarez**: feat: Add activity tracking event emitter in API gateway
- `2022-10-10T20:07:42Z` — **Priya Nair**: docs: Document architecture decision for monorepo
- `2022-10-10T20:09:41Z` — **Marcus Webb**: docs: Add ADR for JWT session strategy
- `2022-10-10T20:14:13Z` — **Grace Osei**: feat: Add organization create/list API in API gateway
- `2022-10-10T20:15:51Z` — **Ava Chen**: fix: Fix JWT expiry skew between api nodes
- `2022-10-10T20:59:07Z` — **Priya Nair**: Add unit tests for password hashing helpers with better error codes
- `2022-10-11T02:19:17Z` — **Theo Martin**: Fix unique email constraint across tenants with better error codes
- `2022-10-11T05:47:50Z` — **Theo Martin**: security: Enforce helmet security headers on API
- `2022-10-11T08:37:09Z` — **Theo Martin**: fix: Fix session refresh race on concurrent tabs behind feature flag
- `2022-10-11T08:38:51Z` — **Noah Okonkwo**: security: Harden password policy validation
- `2022-10-11T11:17:27Z` — **Noah Okonkwo**: Add ADR for JWT session strategy with better error codes
- `2022-10-11T11:23:05Z` — **Sofia Park**: Add JWT access token issuance
- `2022-10-11T11:42:15Z` — **Diego Alvarez**: Add Next.js app shell and routing after incident review
- `2022-10-11T13:26:45Z` — **Elena Rossi**: feat: Add role and permission seed data
- `2022-10-11T13:42:25Z` — **Theo Martin**: feat: Add tenant context resolver from JWT claims after incident review
- `2022-10-11T14:37:11Z` — **Marcus Webb**: Add RBAC middleware for protected routes (#3206)
- `2022-10-11T15:44:04Z` — **Noah Okonkwo**: test: Add organization isolation query tests with better error codes
- `2022-10-11T16:05:39Z` — **Riley Brooks**: perf: Add composite index on users.email
- `2022-10-11T18:59:50Z` — **Sofia Park**: Add ADR for JWT session strategy (#3209)
- `2022-10-11T19:21:11Z` — **Sofia Park**: feat: Add PostgreSQL docker compose service (#3210)
- `2022-10-11T20:39:26Z` — **Noah Okonkwo**: feat: Add audit log table and write helper
- `2022-10-11T20:47:02Z` — **Leo Petrov**: chore: Sync .env.example with new auth vars behind feature flag
