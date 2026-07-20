import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import type { PrismaClient } from '../../lib/prisma.js';
import type { Redis } from '../../lib/redis.js';
import type { RedisStore } from '../../lib/redis.js';

export interface HealthOpts {
  prisma: PrismaClient;
  redis: Redis;
  redisStore: RedisStore;
}

const healthRoutes: FastifyPluginAsync<HealthOpts> = async (app, opts) => {
  const r = app.withTypeProvider<ZodTypeProvider>();

  r.get(
    '/health',
    {
      schema: {
        tags: ['health'],
        summary: 'Liveness + basic health',
        security: [],
        response: {
          200: z.object({
            status: z.literal('ok'),
            service: z.string(),
            timestamp: z.string(),
            uptime: z.number(),
          }),
        },
      },
    },
    async () => ({
      status: 'ok' as const,
      service: 'getero-api',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    }),
  );

  r.get(
    '/live',
    {
      schema: {
        tags: ['health'],
        summary: 'Kubernetes liveness probe',
        security: [],
      },
    },
    async () => ({ status: 'alive' as const }),
  );

  r.get(
    '/ready',
    {
      schema: {
        tags: ['health'],
        summary: 'Kubernetes readiness probe (DB + Redis)',
        security: [],
      },
    },
    async (_request, reply) => {
      const checks: Record<string, 'ok' | 'error'> = {
        database: 'error',
        redis: 'error',
      };

      try {
        await opts.prisma.$queryRaw`SELECT 1`;
        checks.database = 'ok';
      } catch {
        checks.database = 'error';
      }

      try {
        const ok = await opts.redisStore.ping();
        checks.redis = ok ? 'ok' : 'error';
      } catch {
        checks.redis = 'error';
      }

      const ready = checks.database === 'ok' && checks.redis === 'ok';
      return reply.status(ready ? 200 : 503).send({
        status: ready ? 'ready' : 'not_ready',
        checks,
        timestamp: new Date().toISOString(),
      });
    },
  );
};

export default healthRoutes;
