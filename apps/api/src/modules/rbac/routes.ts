import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { PrismaClient } from '../../lib/prisma.js';
import { authTenantPerm } from '../../utils/guards.js';
import { RbacService } from './service.js';
import { assignRoleSchema, listQuerySchema, unassignRoleSchema } from './schemas.js';

export interface RbacRoutesOpts {
  prisma: PrismaClient;
}

const rbacRoutes: FastifyPluginAsync<RbacRoutesOpts> = async (app, opts) => {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const service = new RbacService(opts.prisma);

  r.get('/roles', {
    schema: { tags: ['rbac'], querystring: listQuerySchema },
    preHandler: authTenantPerm(app, 'roles:read'),
  }, async (request) => service.listRoles(request.organizationId, request.query));

  r.get('/permissions', {
    schema: { tags: ['rbac'], querystring: listQuerySchema },
    preHandler: authTenantPerm(app, 'roles:read'),
  }, async (request) => service.listPermissions(request.query));

  r.post('/assign', {
    schema: { tags: ['rbac'], body: assignRoleSchema },
    preHandler: authTenantPerm(app, 'roles:manage'),
  }, async (request, reply) =>
    reply.status(201).send(await service.assignRole(request.organizationId, request.body)));

  r.post('/unassign', {
    schema: { tags: ['rbac'], body: unassignRoleSchema },
    preHandler: authTenantPerm(app, 'roles:manage'),
  }, async (request) => service.unassignRole(request.organizationId, request.body));
};

export default rbacRoutes;
