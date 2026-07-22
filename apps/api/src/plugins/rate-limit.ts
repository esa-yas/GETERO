import fp from 'fastify-plugin';
import rateLimit from '@fastify/rate-limit';
import type { FastifyPluginAsync } from 'fastify';
import type { Env } from '../config/env.js';
import type { RedisClient } from '../lib/redis.js';

const rateLimitPlugin: FastifyPluginAsync<{
  env: Env;
  redis?: RedisClient;
}> = async (app, opts) => {
  const useRedis = Boolean(opts.redis) && opts.env.NODE_ENV !== 'test';

  await app.register(rateLimit, {
    global: true,
    max: opts.env.RATE_LIMIT_MAX,
    timeWindow: opts.env.RATE_LIMIT_TIME_WINDOW,
    ...(useRedis ? { redis: opts.redis, nameSpace: 'getero-rl:' } : {}),
    keyGenerator: (request) => {
      const userId = request.user?.sub;
      return userId ? `user:${userId}` : `ip:${request.ip}`;
    },
    errorResponseBuilder: (_request, context) => ({
      error: {
        code: 'RATE_LIMITED',
        message: `Rate limit exceeded, retry after ${context.after}`,
      },
    }),
  });
};

export default fp(rateLimitPlugin, { name: 'rate-limit-plugin' });
