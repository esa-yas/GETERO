import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import type { PrismaClient } from '../../lib/prisma.js';
import { authTenantPerm } from '../../utils/guards.js';
import { ProjectsService } from './service.js';
import {
  createMilestoneSchema,
  createProjectSchema,
  createSprintSchema,
  createTaskSchema,
  createTimeEntrySchema,
  idParamsSchema,
  listSchema,
  updateMilestoneSchema,
  updateProjectSchema,
  updateSprintSchema,
  updateTaskSchema,
  updateTimeEntrySchema,
} from './schemas.js';

export interface ProjectsRoutesOpts {
  prisma: PrismaClient;
}

const projectsRoutes: FastifyPluginAsync<ProjectsRoutesOpts> = async (app, opts) => {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const service = new ProjectsService(opts.prisma);

  // Static nested resources first (before /:id)
  r.get('/tasks', {
    schema: { tags: ['projects'], querystring: listSchema },
    preHandler: authTenantPerm(app, 'projects:read'),
  }, async (request) => service.listTasks(request.organizationId, request.query));

  r.post('/tasks', {
    schema: { tags: ['projects'], body: createTaskSchema },
    preHandler: authTenantPerm(app, 'projects:write'),
  }, async (request, reply) =>
    reply.status(201).send(await service.createTask(request.organizationId, request.body)));

  r.get('/tasks/:id', {
    schema: { tags: ['projects'], params: idParamsSchema },
    preHandler: authTenantPerm(app, 'projects:read'),
  }, async (request) => service.getTask(request.organizationId, request.params.id));

  r.patch('/tasks/:id', {
    schema: { tags: ['projects'], params: idParamsSchema, body: updateTaskSchema },
    preHandler: authTenantPerm(app, 'projects:write'),
  }, async (request) =>
    service.updateTask(request.organizationId, request.params.id, request.body));

  r.delete('/tasks/:id', {
    schema: { tags: ['projects'], params: idParamsSchema },
    preHandler: authTenantPerm(app, 'projects:manage'),
  }, async (request) => service.deleteTask(request.organizationId, request.params.id));

  r.get('/sprints', {
    schema: { tags: ['projects'], querystring: listSchema },
    preHandler: authTenantPerm(app, 'projects:read'),
  }, async (request) => service.listSprints(request.organizationId, request.query));

  r.post('/sprints', {
    schema: { tags: ['projects'], body: createSprintSchema },
    preHandler: authTenantPerm(app, 'projects:write'),
  }, async (request, reply) =>
    reply.status(201).send(await service.createSprint(request.organizationId, request.body)));

  r.get('/sprints/:id', {
    schema: { tags: ['projects'], params: idParamsSchema },
    preHandler: authTenantPerm(app, 'projects:read'),
  }, async (request) => service.getSprint(request.organizationId, request.params.id));

  r.patch('/sprints/:id', {
    schema: { tags: ['projects'], params: idParamsSchema, body: updateSprintSchema },
    preHandler: authTenantPerm(app, 'projects:write'),
  }, async (request) =>
    service.updateSprint(request.organizationId, request.params.id, request.body));

  r.delete('/sprints/:id', {
    schema: { tags: ['projects'], params: idParamsSchema },
    preHandler: authTenantPerm(app, 'projects:manage'),
  }, async (request) => service.deleteSprint(request.organizationId, request.params.id));

  r.get('/milestones', {
    schema: { tags: ['projects'], querystring: listSchema },
    preHandler: authTenantPerm(app, 'projects:read'),
  }, async (request) => service.listMilestones(request.organizationId, request.query));

  r.post('/milestones', {
    schema: { tags: ['projects'], body: createMilestoneSchema },
    preHandler: authTenantPerm(app, 'projects:write'),
  }, async (request, reply) =>
    reply.status(201).send(await service.createMilestone(request.organizationId, request.body)));

  r.get('/milestones/:id', {
    schema: { tags: ['projects'], params: idParamsSchema },
    preHandler: authTenantPerm(app, 'projects:read'),
  }, async (request) => service.getMilestone(request.organizationId, request.params.id));

  r.patch('/milestones/:id', {
    schema: { tags: ['projects'], params: idParamsSchema, body: updateMilestoneSchema },
    preHandler: authTenantPerm(app, 'projects:write'),
  }, async (request) =>
    service.updateMilestone(request.organizationId, request.params.id, request.body));

  r.delete('/milestones/:id', {
    schema: { tags: ['projects'], params: idParamsSchema },
    preHandler: authTenantPerm(app, 'projects:manage'),
  }, async (request) => service.deleteMilestone(request.organizationId, request.params.id));

  r.get('/time-entries', {
    schema: { tags: ['projects'], querystring: listSchema },
    preHandler: authTenantPerm(app, 'projects:read'),
  }, async (request) => service.listTimeEntries(request.organizationId, request.query));

  r.post('/time-entries', {
    schema: { tags: ['projects'], body: createTimeEntrySchema },
    preHandler: authTenantPerm(app, 'projects:write'),
  }, async (request, reply) =>
    reply
      .status(201)
      .send(await service.createTimeEntry(request.organizationId, request.user.sub, request.body)));

  r.get('/time-entries/:id', {
    schema: { tags: ['projects'], params: idParamsSchema },
    preHandler: authTenantPerm(app, 'projects:read'),
  }, async (request) => service.getTimeEntry(request.organizationId, request.params.id));

  r.patch('/time-entries/:id', {
    schema: { tags: ['projects'], params: idParamsSchema, body: updateTimeEntrySchema },
    preHandler: authTenantPerm(app, 'projects:write'),
  }, async (request) =>
    service.updateTimeEntry(request.organizationId, request.params.id, request.body));

  r.delete('/time-entries/:id', {
    schema: { tags: ['projects'], params: idParamsSchema },
    preHandler: authTenantPerm(app, 'projects:manage'),
  }, async (request) => service.deleteTimeEntry(request.organizationId, request.params.id));

  // Project collection + by id last
  r.get('/', {
    schema: { tags: ['projects'], querystring: listSchema },
    preHandler: authTenantPerm(app, 'projects:read'),
  }, async (request) => service.listProjects(request.organizationId, request.query));

  r.post('/', {
    schema: { tags: ['projects'], body: createProjectSchema },
    preHandler: authTenantPerm(app, 'projects:write'),
  }, async (request, reply) =>
    reply
      .status(201)
      .send(await service.createProject(request.organizationId, request.user.sub, request.body)));

  r.get('/:id', {
    schema: { tags: ['projects'], params: idParamsSchema },
    preHandler: authTenantPerm(app, 'projects:read'),
  }, async (request) => service.getProject(request.organizationId, request.params.id));

  r.patch('/:id', {
    schema: { tags: ['projects'], params: idParamsSchema, body: updateProjectSchema },
    preHandler: authTenantPerm(app, 'projects:write'),
  }, async (request) =>
    service.updateProject(request.organizationId, request.params.id, request.body));

  r.delete('/:id', {
    schema: { tags: ['projects'], params: idParamsSchema },
    preHandler: authTenantPerm(app, 'projects:manage'),
  }, async (request) => service.deleteProject(request.organizationId, request.params.id));
};

export default projectsRoutes;
