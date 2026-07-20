import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { PrismaClient } from '../../lib/prisma.js';
import { authTenant } from '../../utils/guards.js';
import { NotificationService } from './service.js';
import { idParamsSchema, listQuerySchema } from './schemas.js';

export interface NotificationRoutesOpts {
  prisma: PrismaClient;
}

const notificationRoutes: FastifyPluginAsync<NotificationRoutesOpts> = async (app, opts) => {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const service = new NotificationService(opts.prisma);

  r.get('/', {
    schema: { tags: ['notifications'], querystring: listQuerySchema },
    preHandler: authTenant(app),
  }, async (request) => service.list(request.organizationId, request.user.sub, request.query));

  r.post('/:id/read', {
    schema: { tags: ['notifications'], params: idParamsSchema },
    preHandler: authTenant(app),
  }, async (request) => service.markRead(request.organizationId, request.user.sub, request.params.id));

  r.post('/read-all', {
    schema: { tags: ['notifications'], summary: 'Mark all notifications as read' },
    preHandler: authTenant(app),
  }, async (request) => service.markAllRead(request.organizationId, request.user.sub));
};

export default notificationRoutes;
