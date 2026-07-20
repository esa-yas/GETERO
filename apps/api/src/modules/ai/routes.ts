import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { PrismaClient } from '../../lib/prisma.js';
import type { Env } from '../../config/env.js';
import { authTenantPerm } from '../../utils/guards.js';
import { AiService } from './service.js';
import {
  createConversationSchema,
  idParamsSchema,
  listQuerySchema,
  sendMessageSchema,
} from './schemas.js';

export interface AiRoutesOpts {
  prisma: PrismaClient;
  env: Env;
}

const aiRoutes: FastifyPluginAsync<AiRoutesOpts> = async (app, opts) => {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const service = new AiService(opts.prisma, opts.env);

  r.get('/conversations', { schema: { tags: ['ai'], querystring: listQuerySchema }, preHandler: authTenantPerm(app, 'ai:read') },
    async (request) => service.listConversations(request.organizationId, request.user.sub, request.query));
  r.post('/conversations', { schema: { tags: ['ai'], body: createConversationSchema }, preHandler: authTenantPerm(app, 'ai:read') },
    async (request, reply) =>
      reply.status(201).send(await service.createConversation(request.organizationId, request.user.sub, request.body)));
  r.get('/conversations/:id', { schema: { tags: ['ai'], params: idParamsSchema }, preHandler: authTenantPerm(app, 'ai:read') },
    async (request) => service.getConversation(request.organizationId, request.user.sub, request.params.id));
  r.post('/conversations/:id/messages', { schema: { tags: ['ai'], params: idParamsSchema, body: sendMessageSchema }, preHandler: authTenantPerm(app, 'ai:read') },
    async (request) => service.sendMessage(request.organizationId, request.user.sub, request.params.id, request.body));
  r.delete('/conversations/:id', { schema: { tags: ['ai'], params: idParamsSchema }, preHandler: authTenantPerm(app, 'ai:read') },
    async (request) => service.deleteConversation(request.organizationId, request.user.sub, request.params.id));

  r.get('/documents', { schema: { tags: ['ai'], querystring: listQuerySchema }, preHandler: authTenantPerm(app, 'ai:read') },
    async (request) => service.listDocuments(request.organizationId, request.query));
};

export default aiRoutes;
