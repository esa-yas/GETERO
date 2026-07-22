import Fastify from 'fastify';
import helmet from '@fastify/helmet';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { Env } from './config/env.js';
import { createLogger } from './lib/logger.js';
import { createPrismaClient } from './lib/prisma.js';
import { createRedis, RedisStore } from './lib/redis.js';
import { errorHandler } from './middleware/error-handler.js';
import requestContext from './middleware/request-context.js';
import authPlugin from './plugins/auth.js';
import corsPlugin from './plugins/cors.js';
import rateLimitPlugin from './plugins/rate-limit.js';
import rbacPlugin from './plugins/rbac.js';
import sensitizePlugin from './plugins/sensitize.js';
import swaggerPlugin from './plugins/swagger.js';
import tenantPlugin from './plugins/tenant.js';
import { authRoutes } from './modules/auth/index.js';
import { healthRoutes } from './modules/health/index.js';
import organizationRoutes from './modules/organizations/index.js';
import { usersRoutes } from './modules/users/index.js';
import { rbacRoutes } from './modules/rbac/index.js';
import { crmRoutes } from './modules/crm/index.js';
import { hrmRoutes } from './modules/hrm/index.js';
import { projectsRoutes } from './modules/projects/index.js';
import { educationRoutes } from './modules/education/index.js';
import { aiRoutes } from './modules/ai/index.js';
import { analyticsRoutes } from './modules/analytics/index.js';
import { notificationsRoutes } from './modules/notifications/index.js';
import { auditRoutes } from './modules/audit/index.js';
import { billingRoutes } from './modules/billing/index.js';
import { calendarRoutes } from './modules/calendar/index.js';
import { filesRoutes } from './modules/files/index.js';
import { webhooksRoutes } from './modules/webhooks/index.js';
import { integrationsRoutes } from './modules/integrations/index.js';
import { searchRoutes } from './modules/search/index.js';
import { workflowsRoutes } from './modules/workflows/index.js';
import { reportsRoutes } from './modules/reports/index.js';
import websocketGateway from './websocket/gateway.js';

export interface BuildAppOptions {
  env: Env;
  logger?: boolean | ReturnType<typeof createLogger>;
}

export async function buildApp(opts: BuildAppOptions) {
  const logger =
    opts.logger === false
      ? false
      : opts.logger === true || opts.logger === undefined
        ? createLogger(opts.env)
        : opts.logger;

  const app = Fastify({
    logger,
    genReqId: (req) => {
      const header = req.headers['x-request-id'];
      return typeof header === 'string' && header.length > 0
        ? header
        : `req_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    },
    trustProxy: true,
    requestIdHeader: 'x-request-id',
  }).withTypeProvider<ZodTypeProvider>();

  const prisma = createPrismaClient();
  const redis = createRedis(opts.env, createLogger(opts.env));
  const redisStore = new RedisStore(redis);

  app.decorate('prisma', prisma);
  app.decorate('redis', redis);
  app.decorate('redisStore', redisStore);

  app.setErrorHandler(errorHandler);

  await app.register(helmet, {
    contentSecurityPolicy: false,
  });
  await app.register(requestContext);
  await app.register(sensitizePlugin);
  await app.register(corsPlugin, { env: opts.env });
  await app.register(swaggerPlugin, { env: opts.env });
  await app.register(authPlugin, { env: opts.env, redisStore });
  await app.register(tenantPlugin, { prisma });
  await app.register(rbacPlugin);
  await app.register(rateLimitPlugin, { env: opts.env, redis });

  // Health at root (k8s probes)
  await app.register(healthRoutes, { prisma, redis, redisStore });

  // API v1
  await app.register(
    async (api) => {
      await api.register(authRoutes, {
        prefix: '/auth',
        prisma,
        redisStore,
        env: opts.env,
      });
      await api.register(organizationRoutes, { prefix: '/organizations', prisma });
      await api.register(usersRoutes, { prefix: '/users', prisma });
      await api.register(rbacRoutes, { prefix: '/rbac', prisma });
      await api.register(crmRoutes, { prefix: '/crm', prisma });
      await api.register(hrmRoutes, { prefix: '/hrm', prisma });
      await api.register(projectsRoutes, { prefix: '/projects', prisma });
      await api.register(educationRoutes, { prefix: '/education', prisma });
      await api.register(aiRoutes, { prefix: '/ai', prisma, env: opts.env });
      await api.register(analyticsRoutes, { prefix: '/analytics', prisma });
      await api.register(notificationsRoutes, { prefix: '/notifications', prisma });
      await api.register(auditRoutes, { prefix: '/audit', prisma });
      await api.register(billingRoutes, { prefix: '/billing', prisma });
      await api.register(calendarRoutes, { prefix: '/calendar', prisma });
      await api.register(filesRoutes, { prefix: '/files', prisma });
      await api.register(webhooksRoutes, { prefix: '/webhooks', prisma });
      await api.register(integrationsRoutes, { prefix: '/integrations', prisma });
      await api.register(searchRoutes, { prefix: '/search', prisma });
      await api.register(workflowsRoutes, { prefix: '/workflows', prisma });
      await api.register(reportsRoutes, { prefix: '/reports', prisma });
    },
    { prefix: '/api/v1' },
  );

  await app.register(websocketGateway);

  app.addHook('onClose', async () => {
    await prisma.$disconnect();
    redis.disconnect();
  });

  return app;
}

export type AppInstance = Awaited<ReturnType<typeof buildApp>>;

declare module 'fastify' {
  interface FastifyInstance {
    prisma: ReturnType<typeof createPrismaClient>;
    redis: ReturnType<typeof createRedis>;
    redisStore: RedisStore;
  }
}
