import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { PrismaClient } from '../../lib/prisma.js';
import { authTenantPerm } from '../../utils/guards.js';
import { AnalyticsService } from './service.js';
import { createDashboardSchema, idParamsSchema, listSchema, metricsQuerySchema, updateDashboardSchema } from './schemas.js';

export interface AnalyticsRoutesOpts { prisma: PrismaClient }

const analyticsRoutes: FastifyPluginAsync<AnalyticsRoutesOpts> = async (app, opts) => {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const service = new AnalyticsService(opts.prisma);

  r.get('/dashboards', { schema: { tags: ['analytics'], querystring: listSchema }, preHandler: authTenantPerm(app, 'analytics:read') },
    async (request) => service.listDashboards(request.organizationId, request.query));
  r.post('/dashboards', { schema: { tags: ['analytics'], body: createDashboardSchema }, preHandler: authTenantPerm(app, 'analytics:manage') },
    async (request, reply) => reply.status(201).send(await service.createDashboard(request.organizationId, request.user.sub, request.body)));
  r.get('/dashboards/:id', { schema: { tags: ['analytics'], params: idParamsSchema }, preHandler: authTenantPerm(app, 'analytics:read') },
    async (request) => service.getDashboard(request.organizationId, request.params.id));
  r.patch('/dashboards/:id', { schema: { tags: ['analytics'], params: idParamsSchema, body: updateDashboardSchema }, preHandler: authTenantPerm(app, 'analytics:manage') },
    async (request) => service.updateDashboard(request.organizationId, request.params.id, request.body));
  r.delete('/dashboards/:id', { schema: { tags: ['analytics'], params: idParamsSchema }, preHandler: authTenantPerm(app, 'analytics:manage') },
    async (request) => service.deleteDashboard(request.organizationId, request.params.id));
  r.get('/metrics', { schema: { tags: ['analytics'], querystring: metricsQuerySchema }, preHandler: authTenantPerm(app, 'analytics:read') },
    async (request) => service.metrics(request.organizationId, request.query));
  r.get('/overview', { schema: { tags: ['analytics'], querystring: metricsQuerySchema, summary: 'Executive analytics overview DTO' }, preHandler: authTenantPerm(app, 'analytics:read') },
    async (request) => service.overview(request.organizationId, request.query));
};
export default analyticsRoutes;
