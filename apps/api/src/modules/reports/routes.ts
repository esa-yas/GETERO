import { z } from 'zod';
import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { PrismaClient } from '../../lib/prisma.js';
import { authTenantPerm } from '../../utils/guards.js';
import { ReportsService } from './service.js';
import {
  createReportSchema,
  duplicateReportSchema,
  exportReportSchema,
  idParamsSchema,
  reportListSchema,
  reportQuerySchema,
  runReportSchema,
  shareReportSchema,
  updateReportSchema,
} from './schemas.js';

export interface ReportsRoutesOpts {
  prisma: PrismaClient;
}

const adHocRunSchema = z.object({
  query: reportQuerySchema,
  limit: z.number().int().min(1).max(10_000).default(1000),
});

const reportsRoutes: FastifyPluginAsync<ReportsRoutesOpts> = async (app, opts) => {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const service = new ReportsService(opts.prisma);
  const READ = 'analytics:read';
  const WRITE = 'analytics:write';

  r.get(
    '/',
    {
      schema: { tags: ['reports'], querystring: reportListSchema },
      preHandler: authTenantPerm(app, READ),
    },
    async (request) =>
      service.list(request.organizationId, request.user.sub, request.query),
  );

  r.post(
    '/',
    {
      schema: { tags: ['reports'], body: createReportSchema },
      preHandler: authTenantPerm(app, WRITE),
    },
    async (request, reply) =>
      reply
        .status(201)
        .send(await service.create(request.organizationId, request.user.sub, request.body)),
  );

  r.get(
    '/:id',
    {
      schema: { tags: ['reports'], params: idParamsSchema },
      preHandler: authTenantPerm(app, READ),
    },
    async (request) => service.get(request.organizationId, request.user.sub, request.params.id),
  );

  r.patch(
    '/:id',
    {
      schema: { tags: ['reports'], params: idParamsSchema, body: updateReportSchema },
      preHandler: authTenantPerm(app, WRITE),
    },
    async (request) =>
      service.update(
        request.organizationId,
        request.user.sub,
        request.params.id,
        request.body,
      ),
  );

  r.delete(
    '/:id',
    {
      schema: { tags: ['reports'], params: idParamsSchema },
      preHandler: authTenantPerm(app, WRITE),
    },
    async (request) =>
      service.delete(request.organizationId, request.user.sub, request.params.id),
  );

  r.post(
    '/:id/duplicate',
    {
      schema: { tags: ['reports'], params: idParamsSchema, body: duplicateReportSchema },
      preHandler: authTenantPerm(app, WRITE),
    },
    async (request, reply) =>
      reply
        .status(201)
        .send(
          await service.duplicate(
            request.organizationId,
            request.user.sub,
            request.params.id,
            request.body,
          ),
        ),
  );

  r.post(
    '/:id/share',
    {
      schema: { tags: ['reports'], params: idParamsSchema, body: shareReportSchema },
      preHandler: authTenantPerm(app, WRITE),
    },
    async (request) =>
      service.share(
        request.organizationId,
        request.user.sub,
        request.params.id,
        request.body,
      ),
  );

  r.post(
    '/:id/run',
    {
      schema: { tags: ['reports'], params: idParamsSchema, body: runReportSchema },
      preHandler: authTenantPerm(app, READ),
    },
    async (request) =>
      service.run(request.organizationId, request.user.sub, request.params.id, request.body),
  );

  r.post(
    '/:id/export',
    {
      schema: { tags: ['reports'], params: idParamsSchema, body: exportReportSchema },
      preHandler: authTenantPerm(app, READ),
    },
    async (request, reply) => {
      const result = await service.exportToFileAsset(
        request.organizationId,
        request.user.sub,
        request.params.id,
        request.body,
      );
      return reply.status(201).send(result);
    },
  );

  r.post(
    '/run',
    {
      schema: { tags: ['reports'], body: adHocRunSchema },
      preHandler: authTenantPerm(app, READ),
    },
    async (request) =>
      service.runAdHoc(request.organizationId, request.body.query, request.body.limit),
  );
};

export default reportsRoutes;
