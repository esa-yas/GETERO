import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { PrismaClient } from '../../lib/prisma.js';
import { authTenantPerm } from '../../utils/guards.js';
import { FilesService } from './service.js';
import {
  downloadUrlSchema,
  fileListSchema,
  idParamsSchema,
  registerFileSchema,
} from './schemas.js';

export interface FilesRoutesOpts {
  prisma: PrismaClient;
}

const filesRoutes: FastifyPluginAsync<FilesRoutesOpts> = async (app, opts) => {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const service = new FilesService(opts.prisma);

  r.get('/', { schema: { tags: ['files'], querystring: fileListSchema }, preHandler: authTenantPerm(app, 'files:read') },
    async (request) => service.list(request.organizationId, request.query));
  r.post('/', { schema: { tags: ['files'], body: registerFileSchema, summary: 'Register file metadata + get upload URL' }, preHandler: authTenantPerm(app, 'files:write') },
    async (request, reply) =>
      reply.status(201).send(await service.register(request.organizationId, request.user.sub, request.body)));
  r.get('/:id', { schema: { tags: ['files'], params: idParamsSchema }, preHandler: authTenantPerm(app, 'files:read') },
    async (request) => service.get(request.organizationId, request.params.id));
  r.delete('/:id', { schema: { tags: ['files'], params: idParamsSchema }, preHandler: authTenantPerm(app, 'files:write') },
    async (request) => service.remove(request.organizationId, request.params.id));
  r.post('/:id/download-url', { schema: { tags: ['files'], params: idParamsSchema, body: downloadUrlSchema }, preHandler: authTenantPerm(app, 'files:read') },
    async (request) => service.downloadUrl(request.organizationId, request.params.id, request.body));
};

export default filesRoutes;
