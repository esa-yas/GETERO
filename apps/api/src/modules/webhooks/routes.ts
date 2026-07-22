import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { PrismaClient } from '../../lib/prisma.js';
import { authTenantPerm } from '../../utils/guards.js';
import { WebhooksService } from './service.js';
import {
  createEndpointSchema,
  deliveryListSchema,
  endpointListSchema,
  idParamsSchema,
  testDeliverySchema,
  updateEndpointSchema,
} from './schemas.js';

export interface WebhooksRoutesOpts {
  prisma: PrismaClient;
}

const webhooksRoutes: FastifyPluginAsync<WebhooksRoutesOpts> = async (app, opts) => {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const service = new WebhooksService(opts.prisma);
  const READ = 'org:read';
  const WRITE = 'api:manage';

  r.get('/endpoints', { schema: { tags: ['webhooks'], querystring: endpointListSchema }, preHandler: authTenantPerm(app, READ) },
    async (request) => service.listEndpoints(request.organizationId, request.query));
  r.post('/endpoints', { schema: { tags: ['webhooks'], body: createEndpointSchema, summary: 'Create endpoint (returns secret once)' }, preHandler: authTenantPerm(app, WRITE) },
    async (request, reply) => reply.status(201).send(await service.createEndpoint(request.organizationId, request.body)));
  r.get('/endpoints/:id', { schema: { tags: ['webhooks'], params: idParamsSchema }, preHandler: authTenantPerm(app, READ) },
    async (request) => service.getEndpoint(request.organizationId, request.params.id));
  r.patch('/endpoints/:id', { schema: { tags: ['webhooks'], params: idParamsSchema, body: updateEndpointSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request) => service.updateEndpoint(request.organizationId, request.params.id, request.body));
  r.delete('/endpoints/:id', { schema: { tags: ['webhooks'], params: idParamsSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request) => service.deleteEndpoint(request.organizationId, request.params.id));
  r.post('/endpoints/:id/rotate-secret', { schema: { tags: ['webhooks'], params: idParamsSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request) => service.rotateSecret(request.organizationId, request.params.id));

  r.get('/deliveries', { schema: { tags: ['webhooks'], querystring: deliveryListSchema }, preHandler: authTenantPerm(app, READ) },
    async (request) => service.listDeliveries(request.organizationId, request.query));
  r.get('/deliveries/:id', { schema: { tags: ['webhooks'], params: idParamsSchema }, preHandler: authTenantPerm(app, READ) },
    async (request) => service.getDelivery(request.organizationId, request.params.id));
  r.post('/deliveries/:id/retry', { schema: { tags: ['webhooks'], params: idParamsSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request) => service.retryDelivery(request.organizationId, request.params.id));

  r.post('/test', { schema: { tags: ['webhooks'], body: testDeliverySchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request, reply) => reply.status(201).send(await service.enqueueTest(request.organizationId, request.body)));
};

export default webhooksRoutes;
