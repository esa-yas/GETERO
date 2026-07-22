import type { CalendarEvent, EventAttendee, User } from '@getero/database';

// ---------------------------------------------------------------------------
// Response DTOs
// ---------------------------------------------------------------------------

export interface EventAttendeeDto {
  id: string;
  userId: string;
  status: EventAttendee['status'];
  isOptional: boolean;
  respondedAt: string | null;
  user?: {
    id: string;
    email: string;
  };
}

export interface CalendarEventDto {
  id: string;
  organizationId: string;
  organizerId: string;
  title: string;
  description: string | null;
  location: string | null;
  meetingUrl: string | null;
  startAt: string;
  endAt: string;
  allDay: boolean;
  timezone: string;
  status: CalendarEvent['status'];
  visibility: CalendarEvent['visibility'];
  recurrenceRule: string | null;
  entityType: string | null;
  entityId: string | null;
  metadata: Record<string, unknown>;
  durationMinutes: number;
  attendees?: EventAttendeeDto[];
  createdAt: string;
  updatedAt: string;
}

export interface CalendarEventListItemDto {
  id: string;
  title: string;
  startAt: string;
  endAt: string;
  allDay: boolean;
  status: CalendarEvent['status'];
  visibility: CalendarEvent['visibility'];
  attendeeCount: number;
  organizerId: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toIso(date: Date | null | undefined): string | null {
  return date ? date.toISOString() : null;
}

function asRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

function durationMinutes(startAt: Date, endAt: Date): number {
  return Math.max(0, Math.round((endAt.getTime() - startAt.getTime()) / 60_000));
}

type AttendeeWithUser = EventAttendee & {
  user?: Pick<User, 'id' | 'email'> | null;
};

// ---------------------------------------------------------------------------
// Mappers
// ---------------------------------------------------------------------------

export function mapEventAttendee(attendee: AttendeeWithUser): EventAttendeeDto {
  return {
    id: attendee.id,
    userId: attendee.userId,
    status: attendee.status,
    isOptional: attendee.isOptional,
    respondedAt: toIso(attendee.respondedAt),
    ...(attendee.user
      ? { user: { id: attendee.user.id, email: attendee.user.email } }
      : {}),
  };
}

export function mapCalendarEvent(
  event: CalendarEvent & { attendees?: AttendeeWithUser[] },
): CalendarEventDto {
  return {
    id: event.id,
    organizationId: event.organizationId,
    organizerId: event.organizerId,
    title: event.title,
    description: event.description,
    location: event.location,
    meetingUrl: event.meetingUrl,
    startAt: event.startAt.toISOString(),
    endAt: event.endAt.toISOString(),
    allDay: event.allDay,
    timezone: event.timezone,
    status: event.status,
    visibility: event.visibility,
    recurrenceRule: event.recurrenceRule,
    entityType: event.entityType,
    entityId: event.entityId,
    metadata: asRecord(event.metadata),
    durationMinutes: durationMinutes(event.startAt, event.endAt),
    ...(event.attendees ? { attendees: event.attendees.map(mapEventAttendee) } : {}),
    createdAt: event.createdAt.toISOString(),
    updatedAt: event.updatedAt.toISOString(),
  };
}

export function mapCalendarEventListItem(
  event: CalendarEvent & { attendees?: EventAttendee[] },
): CalendarEventListItemDto {
  return {
    id: event.id,
    title: event.title,
    startAt: event.startAt.toISOString(),
    endAt: event.endAt.toISOString(),
    allDay: event.allDay,
    status: event.status,
    visibility: event.visibility,
    attendeeCount: event.attendees?.length ?? 0,
    organizerId: event.organizerId,
  };
}
