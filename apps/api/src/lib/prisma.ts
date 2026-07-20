import { PrismaClient } from '@getero/database';

declare global {
  // eslint-disable-next-line no-var
  var __geteroPrisma: PrismaClient | undefined;
}

export function createPrismaClient(): PrismaClient {
  if (globalThis.__geteroPrisma) {
    return globalThis.__geteroPrisma;
  }

  const client = new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? [{ emit: 'event', level: 'query' }, 'warn', 'error']
        : ['warn', 'error'],
  });

  if (process.env.NODE_ENV !== 'production') {
    globalThis.__geteroPrisma = client;
  }

  return client;
}

export type { PrismaClient };
