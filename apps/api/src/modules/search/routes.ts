import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { PrismaClient } from '../../lib/prisma.js';
import { authTenant } from '../../utils/guards.js';
import { SearchService } from './service.js';
import { searchQuerySchema } from './schemas.js';

export interface SearchRoutesOpts {
  prisma: PrismaClient;
}

const searchRoutes: FastifyPluginAsync<SearchRoutesOpts> = async (app, opts) => {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const service = new SearchService(opts.prisma);

  r.get(
    '/',
    {
      schema: {
        tags: ['search'],
        summary: 'Global tenant-scoped search across entities',
        querystring: searchQuerySchema,
      },
      preHandler: authTenant(app),
    },
    async (request) =>
      service.search(request.organizationId, request.query.q, request.query.limit, request.query.types),
  );
};

export default searchRoutes;
