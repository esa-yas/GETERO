import { z } from 'zod';
import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { PrismaClient } from '../../lib/prisma.js';
import { authTenantPerm } from '../../utils/guards.js';
import { WorkflowsService } from './service.js';
import {
  createDefinitionSchema,
  definitionListSchema,
  idParamsSchema,
  runListSchema,
  runWorkflowSchema,
  updateDefinitionSchema,
} from './schemas.js';

const setStatusSchema = z.object({
  status: z.enum(['DRAFT', 'ACTIVE', 'PAUSED', 'ARCHIVED']),
});

export interface WorkflowsRoutesOpts {
  prisma: PrismaClient;
}

const workflowsRoutes: FastifyPluginAsync<WorkflowsRoutesOpts> = async (app, opts) => {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const service = new WorkflowsService(opts.prisma);
  const READ = 'ai:read';
  const WRITE = 'ai:write';

  r.get('/', { schema: { tags: ['workflows'], querystring: definitionListSchema }, preHandler: authTenantPerm(app, READ) },
    async (request) => service.listDefinitions(request.organizationId, request.query));
  r.post('/', { schema: { tags: ['workflows'], body: createDefinitionSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request, reply) => reply.status(201).send(await service.createDefinition(request.organizationId, request.body)));
  r.get('/:id', { schema: { tags: ['workflows'], params: idParamsSchema }, preHandler: authTenantPerm(app, READ) },
    async (request) => service.getDefinition(request.organizationId, request.params.id));
  r.patch('/:id', { schema: { tags: ['workflows'], params: idParamsSchema, body: updateDefinitionSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request) => service.updateDefinition(request.organizationId, request.params.id, request.body));
  r.post('/:id/status', { schema: { tags: ['workflows'], params: idParamsSchema, body: setStatusSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request) => service.setStatus(request.organizationId, request.params.id, request.body.status));
  r.delete('/:id', { schema: { tags: ['workflows'], params: idParamsSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request) => service.deleteDefinition(request.organizationId, request.params.id));

  r.post('/:id/run', { schema: { tags: ['workflows'], params: idParamsSchema, body: runWorkflowSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request, reply) =>
      reply.status(202).send(await service.triggerRun(request.organizationId, request.params.id, request.user.sub, request.body)));

  r.get('/runs/all', { schema: { tags: ['workflows'], querystring: runListSchema }, preHandler: authTenantPerm(app, READ) },
    async (request) => service.listRuns(request.organizationId, request.query));
  r.get('/runs/:id', { schema: { tags: ['workflows'], params: idParamsSchema }, preHandler: authTenantPerm(app, READ) },
    async (request) => service.getRun(request.organizationId, request.params.id));
  r.post('/runs/:id/cancel', { schema: { tags: ['workflows'], params: idParamsSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request) => service.cancelRun(request.organizationId, request.params.id));
};

export default workflowsRoutes;
