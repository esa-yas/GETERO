import { PrismaClient } from '@prisma/client';
import { createPrismaClient } from './client.js';

/**
 * Soft-delete middleware note
 * ---------------------------
 * Many tenant entities expose `deletedAt` for soft deletes. Prisma does not
 * filter soft-deleted rows by default. Before shipping query paths that should
 * hide deleted records, either:
 *
 * 1. Scope reads with `where: { deletedAt: null }`, or
 * 2. Add a Prisma Client Extension that injects soft-delete filters and maps
 *    `delete` → `update({ deletedAt: new Date() })`.
 *
 * Avoid relying on the legacy `$use` middleware API; prefer Client Extensions
 * (Prisma 4.16+ / Prisma 6).
 */

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export const prisma: PrismaClient =
  globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export { createPrismaClient } from './client.js';
export type { CreatePrismaClientOptions } from './client.js';
export { Prisma, PrismaClient } from '@prisma/client';
export * from '@prisma/client';
