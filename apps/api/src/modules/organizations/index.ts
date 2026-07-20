import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import type { PrismaClient } from '../../lib/prisma.js';
import { authTenant, authTenantPerm } from '../../utils/guards.js';
import { OrganizationService } from './service.js';
import {
  createDepartmentSchema,
  createInvitationSchema,
  createOrganizationSchema,
  createTeamSchema,
  listQuerySchema,
  updateDepartmentSchema,
  updateOrganizationSchema,
  updateTeamSchema,
} from './schemas.js';

export interface OrgRoutesOpts {
  prisma: PrismaClient;
}

const organizationRoutes: FastifyPluginAsync<OrgRoutesOpts> = async (app, opts) => {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const service = new OrganizationService(opts.prisma);

  r.post(
    '/',
    {
      schema: {
        tags: ['organizations'],
        summary: 'Create a new organization',
        body: createOrganizationSchema,
      },
      preHandler: [app.authenticate],
    },
    async (request, reply) => {
      const org = await service.createForUser(request.user.sub, request.body);
      return reply.status(201).send(org);
    },
  );

  r.get(
    '/current',
    {
      schema: { tags: ['organizations'], summary: 'Get current organization' },
      preHandler: authTenant(app),
    },
    async (request) => service.get(request.organizationId),
  );

  r.patch(
    '/current',
    {
      schema: {
        tags: ['organizations'],
        summary: 'Update current organization',
        body: updateOrganizationSchema,
      },
      preHandler: authTenantPerm(app, 'org:manage'),
    },
    async (request) => service.update(request.organizationId, request.body),
  );

  // Departments
  r.get(
    '/departments',
    {
      schema: {
        tags: ['organizations'],
        summary: 'List departments',
        querystring: listQuerySchema,
      },
      preHandler: authTenantPerm(app, 'org:read'),
    },
    async (request) => service.listDepartments(request.organizationId, request.query),
  );

  r.post(
    '/departments',
    {
      schema: {
        tags: ['organizations'],
        summary: 'Create department',
        body: createDepartmentSchema,
      },
      preHandler: authTenantPerm(app, 'org:manage'),
    },
    async (request, reply) => {
      const dept = await service.createDepartment(request.organizationId, request.body);
      return reply.status(201).send(dept);
    },
  );

  r.get(
    '/departments/:id',
    {
      schema: {
        tags: ['organizations'],
        params: z.object({ id: z.string() }),
      },
      preHandler: authTenantPerm(app, 'org:read'),
    },
    async (request) => service.getDepartment(request.organizationId, request.params.id),
  );

  r.patch(
    '/departments/:id',
    {
      schema: {
        tags: ['organizations'],
        params: z.object({ id: z.string() }),
        body: updateDepartmentSchema,
      },
      preHandler: authTenantPerm(app, 'org:manage'),
    },
    async (request) =>
      service.updateDepartment(request.organizationId, request.params.id, request.body),
  );

  r.delete(
    '/departments/:id',
    {
      schema: {
        tags: ['organizations'],
        params: z.object({ id: z.string() }),
      },
      preHandler: authTenantPerm(app, 'org:manage'),
    },
    async (request) => service.deleteDepartment(request.organizationId, request.params.id),
  );

  // Teams
  r.get(
    '/teams',
    {
      schema: {
        tags: ['organizations'],
        querystring: listQuerySchema,
      },
      preHandler: authTenantPerm(app, 'org:read'),
    },
    async (request) => service.listTeams(request.organizationId, request.query),
  );

  r.post(
    '/teams',
    {
      schema: {
        tags: ['organizations'],
        body: createTeamSchema,
      },
      preHandler: authTenantPerm(app, 'org:manage'),
    },
    async (request, reply) => {
      const team = await service.createTeam(request.organizationId, request.body);
      return reply.status(201).send(team);
    },
  );

  r.get(
    '/teams/:id',
    {
      schema: {
        tags: ['organizations'],
        params: z.object({ id: z.string() }),
      },
      preHandler: authTenantPerm(app, 'org:read'),
    },
    async (request) => service.getTeam(request.organizationId, request.params.id),
  );

  r.patch(
    '/teams/:id',
    {
      schema: {
        tags: ['organizations'],
        params: z.object({ id: z.string() }),
        body: updateTeamSchema,
      },
      preHandler: authTenantPerm(app, 'org:manage'),
    },
    async (request) =>
      service.updateTeam(request.organizationId, request.params.id, request.body),
  );

  r.delete(
    '/teams/:id',
    {
      schema: {
        tags: ['organizations'],
        params: z.object({ id: z.string() }),
      },
      preHandler: authTenantPerm(app, 'org:manage'),
    },
    async (request) => service.deleteTeam(request.organizationId, request.params.id),
  );

  // Invitations
  r.get(
    '/invitations',
    {
      schema: {
        tags: ['organizations'],
        querystring: listQuerySchema,
      },
      preHandler: authTenantPerm(app, 'users:read'),
    },
    async (request) => service.listInvitations(request.organizationId, request.query),
  );

  r.post(
    '/invitations',
    {
      schema: {
        tags: ['organizations'],
        body: createInvitationSchema,
      },
      preHandler: authTenantPerm(app, 'users:manage'),
    },
    async (request, reply) => {
      const invite = await service.createInvitation(
        request.organizationId,
        request.user.sub,
        request.body,
      );
      return reply.status(201).send(invite);
    },
  );

  r.delete(
    '/invitations/:id',
    {
      schema: {
        tags: ['organizations'],
        params: z.object({ id: z.string() }),
      },
      preHandler: authTenantPerm(app, 'users:manage'),
    },
    async (request) => service.revokeInvitation(request.organizationId, request.params.id),
  );
};

export default organizationRoutes;
