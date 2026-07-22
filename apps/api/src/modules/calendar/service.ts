import type { PrismaClient, Prisma } from '@getero/database';
import type { z } from 'zod';
import { AppError } from '../../utils/errors.js';
import { buildOffsetPage, offsetArgs } from '../../utils/pagination.js';
import type {
  addAttendeeSchema,
  createEventSchema,
  eventListSchema,
  rsvpSchema,
  updateEventSchema,
} from './schemas.js';

function asJson(value: unknown): Prisma.InputJsonValue | undefined {
  if (value === undefined) return undefined;
  return value as Prisma.InputJsonValue;
}

export class CalendarService {
  constructor(private readonly prisma: PrismaClient) {}

  async listEvents(organizationId: string, query: z.infer<typeof eventListSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where: Prisma.CalendarEventWhereInput = {
      organizationId,
      deletedAt: null,
      ...(query.status ? { status: query.status } : {}),
      ...(query.entityType ? { entityType: query.entityType } : {}),
      ...(query.entityId ? { entityId: query.entityId } : {}),
      ...(query.from || query.to
        ? {
            startAt: {
              ...(query.from ? { gte: new Date(query.from) } : {}),
              ...(query.to ? { lte: new Date(query.to) } : {}),
            },
          }
        : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.calendarEvent.findMany({
        where,
        skip,
        take,
        orderBy: { startAt: query.sortOrder },
        include: { attendees: true },
      }),
      this.prisma.calendarEvent.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createEvent(
    organizationId: string,
    organizerId: string,
    input: z.infer<typeof createEventSchema>,
  ) {
    if (new Date(input.endAt) < new Date(input.startAt)) {
      throw AppError.badRequest('Event end must be after start', 'INVALID_EVENT_RANGE');
    }
    const attendeeIds = new Set(input.attendeeIds ?? []);
    attendeeIds.add(organizerId);
    return this.prisma.calendarEvent.create({
      data: {
        organizationId,
        organizerId,
        title: input.title,
        description: input.description,
        location: input.location,
        meetingUrl: input.meetingUrl || null,
        startAt: new Date(input.startAt),
        endAt: new Date(input.endAt),
        allDay: input.allDay,
        timezone: input.timezone,
        status: input.status,
        visibility: input.visibility,
        recurrenceRule: input.recurrenceRule,
        entityType: input.entityType,
        entityId: input.entityId,
        metadata: asJson(input.metadata) ?? {},
        attendees: {
          create: Array.from(attendeeIds).map((userId) => ({
            userId,
            status: userId === organizerId ? 'ACCEPTED' : 'INVITED',
          })),
        },
      },
      include: { attendees: true },
    });
  }

  async getEvent(organizationId: string, id: string) {
    const event = await this.prisma.calendarEvent.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: { attendees: { include: { user: { select: { id: true, email: true } } } } },
    });
    if (!event) throw AppError.notFound('Event not found');
    return event;
  }

  async updateEvent(
    organizationId: string,
    id: string,
    input: z.infer<typeof updateEventSchema>,
  ) {
    await this.getEvent(organizationId, id);
    return this.prisma.calendarEvent.update({
      where: { id },
      data: {
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        ...(input.location !== undefined ? { location: input.location } : {}),
        ...(input.meetingUrl !== undefined ? { meetingUrl: input.meetingUrl || null } : {}),
        ...(input.startAt !== undefined ? { startAt: new Date(input.startAt) } : {}),
        ...(input.endAt !== undefined ? { endAt: new Date(input.endAt) } : {}),
        ...(input.allDay !== undefined ? { allDay: input.allDay } : {}),
        ...(input.timezone !== undefined ? { timezone: input.timezone } : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.visibility !== undefined ? { visibility: input.visibility } : {}),
        ...(input.recurrenceRule !== undefined ? { recurrenceRule: input.recurrenceRule } : {}),
        ...(input.entityType !== undefined ? { entityType: input.entityType } : {}),
        ...(input.entityId !== undefined ? { entityId: input.entityId } : {}),
        ...(input.metadata !== undefined ? { metadata: asJson(input.metadata) } : {}),
      },
      include: { attendees: true },
    });
  }

  async deleteEvent(organizationId: string, id: string) {
    await this.getEvent(organizationId, id);
    await this.prisma.calendarEvent.update({
      where: { id },
      data: { deletedAt: new Date(), status: 'CANCELLED' },
    });
    return { success: true };
  }

  async addAttendee(
    organizationId: string,
    eventId: string,
    input: z.infer<typeof addAttendeeSchema>,
  ) {
    await this.getEvent(organizationId, eventId);
    return this.prisma.eventAttendee.upsert({
      where: { eventId_userId: { eventId, userId: input.userId } },
      update: { isOptional: input.isOptional },
      create: { eventId, userId: input.userId, isOptional: input.isOptional },
    });
  }

  async rsvp(
    organizationId: string,
    eventId: string,
    userId: string,
    input: z.infer<typeof rsvpSchema>,
  ) {
    await this.getEvent(organizationId, eventId);
    const attendee = await this.prisma.eventAttendee.findUnique({
      where: { eventId_userId: { eventId, userId } },
    });
    if (!attendee) throw AppError.notFound('Attendee not found');
    return this.prisma.eventAttendee.update({
      where: { eventId_userId: { eventId, userId } },
      data: { status: input.status, respondedAt: new Date() },
    });
  }

  async removeAttendee(organizationId: string, eventId: string, userId: string) {
    await this.getEvent(organizationId, eventId);
    await this.prisma.eventAttendee.deleteMany({ where: { eventId, userId } });
    return { success: true };
  }
}
