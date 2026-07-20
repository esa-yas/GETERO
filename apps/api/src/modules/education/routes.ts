import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { PrismaClient } from '../../lib/prisma.js';
import { authTenantPerm } from '../../utils/guards.js';
import { EducationService } from './service.js';
import {
  createAssignmentSchema, createCourseSchema, createEnrollmentSchema,
  createExamSchema, createLessonSchema, idParamsSchema, listSchema, updateCourseSchema,
} from './schemas.js';

export interface EducationRoutesOpts { prisma: PrismaClient }

const educationRoutes: FastifyPluginAsync<EducationRoutesOpts> = async (app, opts) => {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const service = new EducationService(opts.prisma);

  r.get('/courses', { schema: { tags: ['education'], querystring: listSchema }, preHandler: authTenantPerm(app, 'lms:read') },
    async (request) => service.listCourses(request.organizationId, request.query));
  r.post('/courses', { schema: { tags: ['education'], body: createCourseSchema }, preHandler: authTenantPerm(app, 'lms:write') },
    async (request, reply) => reply.status(201).send(await service.createCourse(request.organizationId, request.user.sub, request.body)));
  r.get('/courses/:id', { schema: { tags: ['education'], params: idParamsSchema }, preHandler: authTenantPerm(app, 'lms:read') },
    async (request) => service.getCourse(request.organizationId, request.params.id));
  r.patch('/courses/:id', { schema: { tags: ['education'], params: idParamsSchema, body: updateCourseSchema }, preHandler: authTenantPerm(app, 'lms:write') },
    async (request) => service.updateCourse(request.organizationId, request.params.id, request.body));
  r.delete('/courses/:id', { schema: { tags: ['education'], params: idParamsSchema }, preHandler: authTenantPerm(app, 'lms:manage') },
    async (request) => service.deleteCourse(request.organizationId, request.params.id));

  r.post('/lessons', { schema: { tags: ['education'], body: createLessonSchema }, preHandler: authTenantPerm(app, 'lms:write') },
    async (request, reply) => reply.status(201).send(await service.createLesson(request.body)));

  r.get('/enrollments', { schema: { tags: ['education'], querystring: listSchema }, preHandler: authTenantPerm(app, 'lms:read') },
    async (request) => service.listEnrollments(request.organizationId, request.query));
  r.post('/enrollments', { schema: { tags: ['education'], body: createEnrollmentSchema }, preHandler: authTenantPerm(app, 'lms:enroll') },
    async (request, reply) => reply.status(201).send(await service.createEnrollment(request.organizationId, request.body)));

  r.get('/assignments', { schema: { tags: ['education'], querystring: listSchema }, preHandler: authTenantPerm(app, 'lms:read') },
    async (request) => service.listAssignments(request.organizationId, request.query));
  r.post('/assignments', { schema: { tags: ['education'], body: createAssignmentSchema }, preHandler: authTenantPerm(app, 'lms:write') },
    async (request, reply) => reply.status(201).send(await service.createAssignment(request.organizationId, request.body)));

  r.get('/exams', { schema: { tags: ['education'], querystring: listSchema }, preHandler: authTenantPerm(app, 'lms:read') },
    async (request) => service.listExams(request.organizationId, request.query));
  r.post('/exams', { schema: { tags: ['education'], body: createExamSchema }, preHandler: authTenantPerm(app, 'lms:write') },
    async (request, reply) => reply.status(201).send(await service.createExam(request.organizationId, request.body)));

  r.get('/certificates', { schema: { tags: ['education'], querystring: listSchema }, preHandler: authTenantPerm(app, 'lms:read') },
    async (request) => service.listCertificates(request.organizationId, request.query));
};

export default educationRoutes;
