import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { PrismaClient } from '../../lib/prisma.js';
import { authTenantPerm } from '../../utils/guards.js';
import { IntegrationsService } from './service.js';
import { apiKeyListSchema, createApiKeySchema, idParamsSchema } from './schemas.js';

export interface IntegrationsRoutesOpts {
  prisma: PrismaClient;
}

const integrationsRoutes: FastifyPluginAsync<IntegrationsRoutesOpts> = async (app, opts) => {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const service = new IntegrationsService(opts.prisma);
  const MANAGE = 'api:manage';

  r.get('/api-keys', { schema: { tags: ['integrations'], querystring: apiKeyListSchema }, preHandler: authTenantPerm(app, MANAGE) },
    async (request) => service.listApiKeys(request.organizationId, request.query));
  r.post('/api-keys', { schema: { tags: ['integrations'], body: createApiKeySchema, summary: 'Create API key (returns raw key once)' }, preHandler: authTenantPerm(app, MANAGE) },
    async (request, reply) =>
      reply.status(201).send(await service.createApiKey(request.organizationId, request.user.sub, request.body)));
  r.get('/api-keys/:id', { schema: { tags: ['integrations'], params: idParamsSchema }, preHandler: authTenantPerm(app, MANAGE) },
    async (request) => service.getApiKey(request.organizationId, request.params.id));
  r.post('/api-keys/:id/revoke', { schema: { tags: ['integrations'], params: idParamsSchema }, preHandler: authTenantPerm(app, MANAGE) },
    async (request) => service.revokeApiKey(request.organizationId, request.params.id));
  r.delete('/api-keys/:id', { schema: { tags: ['integrations'], params: idParamsSchema }, preHandler: authTenantPerm(app, MANAGE) },
    async (request) => service.deleteApiKey(request.organizationId, request.params.id));
};

export default integrationsRoutes;
