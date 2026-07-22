import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { PrismaClient } from '../../lib/prisma.js';
import { authTenantPerm } from '../../utils/guards.js';
import { CalendarService } from './service.js';
import {
  addAttendeeSchema,
  createEventSchema,
  eventAttendeeParamsSchema,
  eventListSchema,
  idParamsSchema,
  rsvpSchema,
  updateEventSchema,
} from './schemas.js';

export interface CalendarRoutesOpts {
  prisma: PrismaClient;
}

const calendarRoutes: FastifyPluginAsync<CalendarRoutesOpts> = async (app, opts) => {
  const r = app.withTypeProvider<ZodTypeProvider>();
  const service = new CalendarService(opts.prisma);
  const READ = 'projects:read';
  const WRITE = 'projects:write';

  r.get('/events', { schema: { tags: ['calendar'], querystring: eventListSchema }, preHandler: authTenantPerm(app, READ) },
    async (request) => service.listEvents(request.organizationId, request.query));
  r.post('/events', { schema: { tags: ['calendar'], body: createEventSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request, reply) =>
      reply.status(201).send(await service.createEvent(request.organizationId, request.user.sub, request.body)));
  r.get('/events/:id', { schema: { tags: ['calendar'], params: idParamsSchema }, preHandler: authTenantPerm(app, READ) },
    async (request) => service.getEvent(request.organizationId, request.params.id));
  r.patch('/events/:id', { schema: { tags: ['calendar'], params: idParamsSchema, body: updateEventSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request) => service.updateEvent(request.organizationId, request.params.id, request.body));
  r.delete('/events/:id', { schema: { tags: ['calendar'], params: idParamsSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request) => service.deleteEvent(request.organizationId, request.params.id));

  r.post('/events/:id/attendees', { schema: { tags: ['calendar'], params: idParamsSchema, body: addAttendeeSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request, reply) =>
      reply.status(201).send(await service.addAttendee(request.organizationId, request.params.id, request.body)));
  r.patch('/events/:id/attendees/:userId', { schema: { tags: ['calendar'], params: eventAttendeeParamsSchema, body: rsvpSchema }, preHandler: authTenantPerm(app, READ) },
    async (request) =>
      service.rsvp(request.organizationId, request.params.id, request.params.userId, request.body));
  r.delete('/events/:id/attendees/:userId', { schema: { tags: ['calendar'], params: eventAttendeeParamsSchema }, preHandler: authTenantPerm(app, WRITE) },
    async (request) =>
      service.removeAttendee(request.organizationId, request.params.id, request.params.userId));
};

export default calendarRoutes;
