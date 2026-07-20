import { PrismaClient, type Prisma } from '@prisma/client';

export type CreatePrismaClientOptions = {
  datasourceUrl?: string;
  log?: Prisma.LogLevel[];
};

/**
 * Factory for a configured PrismaClient instance.
 *
 * Soft-delete note: models with `deletedAt` are not filtered automatically.
 * Callers should either:
 *  - pass `{ deletedAt: null }` in queries, or
 *  - install Prisma Client Extensions / middleware that inject soft-delete filters.
 * Prefer Client Extensions on Prisma 6+ over deprecated `$use` middleware.
 */
export function createPrismaClient(
  options: CreatePrismaClientOptions = {},
): PrismaClient {
  const { datasourceUrl, log = ['error', 'warn'] } = options;

  return new PrismaClient({
    datasources: datasourceUrl
      ? { db: { url: datasourceUrl } }
      : undefined,
    log,
  });
}

export type { PrismaClient, Prisma };
