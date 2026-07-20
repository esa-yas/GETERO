import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { PrismaClient } from '../../lib/prisma.js';
import { authTenantPerm } from '../../utils/guards.js';
import { HrmService } from './service.js';
import {
  createAttendanceSchema, createEmployeeSchema, createLeaveSchema,
  createReviewSchema, createSkillSchema, idParamsSchema, listSchema, updateEmployeeSchema,
} from './schemas.js';

export interface HrmRoutesOpts { prisma: PrismaClient }

const hrmRoutes: FastifyPluginAsync<HrmRoutesOpts> = async (app, opts) => {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const service = new HrmService(opts.prisma);

  r.get('/employees', { schema: { tags: ['hrm'], querystring: listSchema }, preHandler: authTenantPerm(app, 'hrm:read') },
    async (request) => service.listEmployees(request.organizationId, request.query));
  r.post('/employees', { schema: { tags: ['hrm'], body: createEmployeeSchema }, preHandler: authTenantPerm(app, 'hrm:write') },
    async (request, reply) => reply.status(201).send(await service.createEmployee(request.organizationId, request.body)));
  r.get('/employees/:id', { schema: { tags: ['hrm'], params: idParamsSchema }, preHandler: authTenantPerm(app, 'hrm:read') },
    async (request) => service.getEmployee(request.organizationId, request.params.id));
  r.patch('/employees/:id', { schema: { tags: ['hrm'], params: idParamsSchema, body: updateEmployeeSchema }, preHandler: authTenantPerm(app, 'hrm:write') },
    async (request) => service.updateEmployee(request.organizationId, request.params.id, request.body));
  r.delete('/employees/:id', { schema: { tags: ['hrm'], params: idParamsSchema }, preHandler: authTenantPerm(app, 'hrm:manage') },
    async (request) => service.deleteEmployee(request.organizationId, request.params.id));

  r.get('/attendance', { schema: { tags: ['hrm'], querystring: listSchema }, preHandler: authTenantPerm(app, 'hrm:read') },
    async (request) => service.listAttendance(request.organizationId, request.query));
  r.post('/attendance', { schema: { tags: ['hrm'], body: createAttendanceSchema }, preHandler: authTenantPerm(app, 'hrm:write') },
    async (request, reply) => reply.status(201).send(await service.createAttendance(request.organizationId, request.body)));

  r.get('/leave', { schema: { tags: ['hrm'], querystring: listSchema }, preHandler: authTenantPerm(app, 'hrm:read') },
    async (request) => service.listLeave(request.organizationId, request.query));
  r.post('/leave', { schema: { tags: ['hrm'], body: createLeaveSchema }, preHandler: authTenantPerm(app, 'hrm:write') },
    async (request, reply) => reply.status(201).send(await service.createLeave(request.organizationId, request.body)));

  r.get('/reviews', { schema: { tags: ['hrm'], querystring: listSchema }, preHandler: authTenantPerm(app, 'hrm:read') },
    async (request) => service.listReviews(request.organizationId, request.query));
  r.post('/reviews', { schema: { tags: ['hrm'], body: createReviewSchema }, preHandler: authTenantPerm(app, 'hrm:write') },
    async (request, reply) => reply.status(201).send(await service.createReview(request.organizationId, request.body)));

  r.get('/skills', { schema: { tags: ['hrm'] }, preHandler: authTenantPerm(app, 'hrm:read') },
    async (request) => service.listSkills(request.organizationId));
  r.post('/skills', { schema: { tags: ['hrm'], body: createSkillSchema }, preHandler: authTenantPerm(app, 'hrm:write') },
    async (request, reply) => reply.status(201).send(await service.createSkill(request.organizationId, request.body)));
};

export default hrmRoutes;
