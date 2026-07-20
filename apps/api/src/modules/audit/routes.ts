import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { PrismaClient } from '../../lib/prisma.js';
import { authTenantPerm } from '../../utils/guards.js';
import { AuditService } from './service.js';
import { auditQuerySchema } from './schemas.js';

export interface AuditRoutesOpts {
  prisma: PrismaClient;
}

const auditRoutes: FastifyPluginAsync<AuditRoutesOpts> = async (app, opts) => {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const service = new AuditService(opts.prisma);

  r.get('/', {
    schema: { tags: ['audit'], querystring: auditQuerySchema },
    preHandler: authTenantPerm(app, 'audit:read'),
  }, async (request) => service.list(request.organizationId, request.query));
};

export default auditRoutes;
