# Getero Engineering Evolution Log (rolling window)

> Simulated educational timeline. See README educational notice.

Progress: 6713 / 37897

- `2023-03-28T20:29:21Z` — **Ava Chen**: Fix unique email constraint across tenants across packages
- `2023-03-28T21:58:31Z` — **Sofia Park**: feat: Add initial Prisma schema for organizations across packages
- `2023-03-28T23:36:47Z` — **Marcus Webb**: test: Add integration test for health endpoints
- `2023-03-29T02:02:27Z` — **Marcus Webb**: Add health check endpoints for API
- `2023-03-29T06:12:00Z` — **Sofia Park**: security: Sanitize error messages in production mode for multi-tenant path
- `2023-03-29T06:19:41Z` — **Hannah Lind**: feat: Add audit log table and write helper (#7679)
- `2023-03-29T06:51:24Z` — **Noah Okonkwo**: Add PostgreSQL docker compose service with better error codes
- `2023-03-29T07:12:36Z` — **Diego Alvarez**: Document architecture decision for monorepo (#7681)
- `2023-03-29T07:33:48Z` — **Noah Okonkwo**: Add Next.js app shell and routing
- `2023-03-29T07:35:31Z` — **Noah Okonkwo**: fix: Fix password hash comparison timing leak path across packages
- `2023-03-29T08:13:49Z` — **Noah Okonkwo**: Fix invite token expiry timezone bug
- `2023-03-29T09:21:57Z` — **Theo Martin**: Fix CORS credentials for local web origin (#7685)
- `2023-03-29T10:56:29Z` — **Grace Osei**: chore: Pin pnpm workspace package versions
- `2023-03-29T11:56:45Z` — **Jonah Blake**: chore: Sync .env.example with new auth vars
- `2023-03-29T13:59:36Z` — **Marcus Webb**: Add role and permission seed data with better error codes
- `2023-03-29T14:22:59Z` — **Amira Hassan**: chore: Sync .env.example with new auth vars with better error codes
- `2023-03-29T15:00:22Z` — **Hannah Lind**: test: Add unit tests for password hashing helpers (#7690)
- `2023-03-29T16:29:40Z` — **Jonah Blake**: Sanitize error messages in production mode
- `2023-03-29T17:28:48Z` — **Jonah Blake**: security: Harden password policy validation with better error codes
- `2023-03-29T17:47:36Z` — **Riley Brooks**: Document architecture decision for monorepo across packages
- `2023-03-29T18:02:25Z` — **Sofia Park**: docs: Add ADR for JWT session strategy
- `2023-03-29T18:32:25Z` — **Leo Petrov**: Fix department soft-delete filtering after incident review
- `2023-03-29T18:46:36Z` — **Elena Rossi**: Document architecture decision for monorepo in API gateway
- `2023-03-29T19:34:30Z` — **Elena Rossi**: Fix prisma client singleton hot-reload leak for multi-tenant path
- `2023-03-29T20:15:07Z` — **Jonah Blake**: Fix missing index on audit_logs.created_at for multi-tenant path
- `2023-03-29T20:28:24Z` — **Grace Osei**: Fix invite token expiry timezone bug for multi-tenant path
- `2023-03-30T01:00:50Z` — **Kai Nakamura**: feat: Add JWT access token issuance in API gateway
- `2023-03-30T01:54:34Z` — **Theo Martin**: perf: Add composite index on users.email
- `2023-03-30T02:02:33Z` — **Hannah Lind**: test: Add unit tests for password hashing helpers
- `2023-03-30T05:12:32Z` — **Hannah Lind**: security: Rotate default JWT secrets in examples only with better error codes
- `2023-03-30T06:42:49Z` — **Elena Rossi**: test: Add integration test for health endpoints for multi-tenant path
- `2023-03-30T08:41:43Z` — **Hannah Lind**: docs: Add ADR for JWT session strategy
- `2023-03-30T10:12:17Z` — **Riley Brooks**: security: Add rate limiting to auth endpoints
- `2023-03-30T10:15:49Z` — **Theo Martin**: chore: Upgrade TypeScript toolchain across packages
- `2023-03-30T10:51:23Z` — **Theo Martin**: Extract pagination utility for list endpoints across packages
- `2023-03-30T11:27:43Z` — **Amira Hassan**: Simplify organization repository queries behind feature flag
- `2023-03-30T12:16:31Z` — **Amira Hassan**: chore: Add prettier and editorconfig defaults after incident review
- `2023-03-30T12:37:12Z` — **Grace Osei**: fix: Fix CORS credentials for local web origin after incident review
- `2023-03-30T13:39:22Z` — **Amira Hassan**: feat: Add user authentication registration endpoint (#7712)
- `2023-03-30T13:56:16Z` — **Diego Alvarez**: test: Add auth login happy-path test (#7713)
