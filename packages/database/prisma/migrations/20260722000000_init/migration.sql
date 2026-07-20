-- Getero initial schema migration placeholder.
-- Generate authoritative SQL with: pnpm --filter @getero/database exec prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script
-- This file is replaced/expanded when `prisma migrate dev` is run against a live database.

-- Enable extensions commonly used in production deployments
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
