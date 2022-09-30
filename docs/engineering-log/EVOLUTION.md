# Getero Engineering Evolution Log (rolling window)

> Simulated educational timeline. See README educational notice.

Progress: 1922 / 37897

- `2022-09-28T16:18:04Z` — **Hannah Lind**: fix: Fix organizationId null on first login behind feature flag
- `2022-09-28T16:38:26Z` — **Jonah Blake**: feat: Add audit log table and write helper for multi-tenant path
- `2022-09-28T16:56:41Z` — **Riley Brooks**: Add tenant context resolver from JWT claims behind feature flag
- `2022-09-28T19:04:13Z` — **Diego Alvarez**: Pin pnpm workspace package versions across packages
- `2022-09-28T20:44:09Z` — **Amira Hassan**: test: Add unit tests for password hashing helpers
- `2022-09-28T22:01:42Z` — **Hannah Lind**: Document multi-tenancy isolation rules
- `2022-09-29T00:11:02Z` — **Leo Petrov**: Optimize organization membership lookup across packages
- `2022-09-29T03:34:20Z` — **Priya Nair**: Fix password hash comparison timing leak path for multi-tenant path
- `2022-09-29T07:48:53Z` — **Diego Alvarez**: Sanitize error messages in production mode in API gateway
- `2022-09-29T07:59:49Z` — **Leo Petrov**: Add ADR for JWT session strategy
- `2022-09-29T08:22:28Z` — **Ava Chen**: Add initial Prisma schema for organizations after incident review
- `2022-09-29T08:44:18Z` — **Marcus Webb**: feat: Add department model and CRUD routes (#2894)
- `2022-09-29T08:50:49Z` — **Leo Petrov**: fix: Fix organizationId null on first login
- `2022-09-29T10:24:19Z` — **Priya Nair**: chore: Sync .env.example with new auth vars in API gateway
- `2022-09-29T10:55:42Z` — **Priya Nair**: Extract pagination utility for list endpoints after incident review
- `2022-09-29T11:02:14Z` — **Priya Nair**: Fix JWT expiry skew between api nodes with better error codes
- `2022-09-29T11:12:54Z` — **Priya Nair**: Pin pnpm workspace package versions
- `2022-09-29T12:17:48Z` — **Priya Nair**: Add organization isolation query tests for multi-tenant path
- `2022-09-29T13:41:08Z` — **Diego Alvarez**: chore: Adjust CI cache keys for node modules (#2901)
- `2022-09-29T14:53:08Z` — **Ava Chen**: docs: Clarify local development bootstrap steps in API gateway
- `2022-09-29T15:02:37Z` — **Grace Osei**: docs: Add ADR for JWT session strategy behind feature flag
- `2022-09-29T15:06:51Z` — **Priya Nair**: chore: Sync .env.example with new auth vars
- `2022-09-29T15:13:05Z` — **Diego Alvarez**: feat: Add PostgreSQL docker compose service (#2905)
- `2022-09-29T16:50:24Z` — **Ava Chen**: Fix prisma client singleton hot-reload leak
- `2022-09-29T16:51:48Z` — **Priya Nair**: fix: Fix missing index on audit_logs.created_at
- `2022-09-29T16:56:52Z` — **Noah Okonkwo**: Fix department soft-delete filtering in API gateway
- `2022-09-29T18:23:55Z` — **Sofia Park**: Fix organizationId null on first login in API gateway
- `2022-09-29T18:24:04Z` — **Sofia Park**: Fix department soft-delete filtering behind feature flag
- `2022-09-29T19:53:03Z` — **Sofia Park**: Fix session refresh race on concurrent tabs in API gateway
- `2022-09-29T20:12:06Z` — **Theo Martin**: test: Add unit tests for password hashing helpers behind feature flag
- `2022-09-29T20:17:35Z` — **Ava Chen**: feat: Add audit log table and write helper after incident review
- `2022-09-29T21:08:39Z` — **Grace Osei**: feat: Add department model and CRUD routes in API gateway
- `2022-09-29T21:17:15Z` — **Amira Hassan**: feat: Add refresh token rotation scaffold
- `2022-09-30T01:15:59Z` — **Sofia Park**: security: Sanitize error messages in production mode (#2916)
- `2022-09-30T01:37:11Z` — **Marcus Webb**: test: Add RBAC deny-path coverage
- `2022-09-30T01:37:38Z` — **Hannah Lind**: Add OpenAPI swagger plugin registration in API gateway
- `2022-09-30T02:09:41Z` — **Marcus Webb**: security: Rotate default JWT secrets in examples only
- `2022-09-30T03:15:15Z` — **Priya Nair**: fix: Fix missing index on audit_logs.created_at behind feature flag
- `2022-09-30T05:19:22Z` — **Marcus Webb**: Restructure packages shared types layout for multi-tenant path
- `2022-09-30T05:38:49Z` — **Theo Martin**: fix: Fix missing index on audit_logs.created_at in API gateway
