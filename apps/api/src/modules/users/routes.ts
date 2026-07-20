import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { PrismaClient } from '../../lib/prisma.js';
import { authTenantPerm } from '../../utils/guards.js';
import { UserService } from './service.js';
import { listUsersQuerySchema } from './schemas.js';

export interface UserRoutesOpts {
  prisma: PrismaClient;
}

const userRoutes: FastifyPluginAsync<UserRoutesOpts> = async (app, opts) => {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const service = new UserService(opts.prisma);

  r.get('/', {
    schema: { tags: ['users'], querystring: listUsersQuerySchema },
    preHandler: authTenantPerm(app, 'users:read'),
  }, async (request) => service.listOrgUsers(request.organizationId, request.query));
};

export default userRoutes;
