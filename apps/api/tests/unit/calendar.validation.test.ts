import { describe, expect, it, vi } from 'vitest';
import { CalendarService } from '../../src/modules/calendar/service.js';
import {
  addAttendeeSchema,
  createEventSchema,
  eventListSchema,
  rsvpSchema,
} from '../../src/modules/calendar/schemas.js';
import { AppError } from '../../src/utils/errors.js';

const validEvent = {
  title: 'Quarterly review',
  startAt: '2026-07-22T14:00:00.000Z',
  endAt: '2026-07-22T15:00:00.000Z',
};

describe('createEventSchema', () => {
  it('accepts a minimal valid event payload', () => {
    const parsed = createEventSchema.parse(validEvent);
    expect(parsed.title).toBe('Quarterly review');
    expect(parsed.allDay).toBe(false);
    expect(parsed.timezone).toBe('UTC');
    expect(parsed.status).toBe('CONFIRMED');
    expect(parsed.visibility).toBe('PRIVATE');
  });

  it('rejects missing title and invalid datetimes', () => {
    expect(() => createEventSchema.parse({ ...validEvent, title: '' })).toThrow();
    expect(() =>
      createEventSchema.parse({ ...validEvent, startAt: 'not-a-date' }),
    ).toThrow();
    expect(() => createEventSchema.parse({ ...validEvent, endAt: '2026-07-22' })).toThrow();
  });

  it('allows optional meetingUrl as empty string', () => {
    const parsed = createEventSchema.parse({ ...validEvent, meetingUrl: '' });
    expect(parsed.meetingUrl).toBe('');
  });

  it('rejects invalid meetingUrl values', () => {
    expect(() =>
      createEventSchema.parse({ ...validEvent, meetingUrl: 'not-a-url' }),
    ).toThrow();
  });

  it('accepts attendee ids and metadata', () => {
    const parsed = createEventSchema.parse({
      ...validEvent,
      attendeeIds: ['user-1', 'user-2'],
      metadata: { source: 'crm' },
    });
    expect(parsed.attendeeIds).toEqual(['user-1', 'user-2']);
    expect(parsed.metadata).toEqual({ source: 'crm' });
  });
});

describe('eventListSchema', () => {
  it('accepts optional date range filters', () => {
    const parsed = eventListSchema.parse({
      from: '2026-07-01T00:00:00.000Z',
      to: '2026-07-31T23:59:59.999Z',
      status: 'CONFIRMED',
    });
    expect(parsed.page).toBe(1);
    expect(parsed.status).toBe('CONFIRMED');
  });
});

describe('addAttendeeSchema and rsvpSchema', () => {
  it('validates attendee and RSVP payloads', () => {
    expect(addAttendeeSchema.parse({ userId: 'user-1' }).isOptional).toBe(false);
    expect(rsvpSchema.parse({ status: 'ACCEPTED' }).status).toBe('ACCEPTED');
  });
});

describe('CalendarService.createEvent range validation', () => {
  it('rejects events where end is before start', async () => {
    const prisma = {
      calendarEvent: {
        create: vi.fn(),
      },
    } as unknown as ConstructorParameters<typeof CalendarService>[0];

    const service = new CalendarService(prisma);
    const input = createEventSchema.parse({
      ...validEvent,
      startAt: '2026-07-22T15:00:00.000Z',
      endAt: '2026-07-22T14:00:00.000Z',
    });

    await expect(service.createEvent('org-1', 'user-org', input)).rejects.toMatchObject({
      statusCode: 400,
      code: 'INVALID_EVENT_RANGE',
    });
    expect(prisma.calendarEvent.create).not.toHaveBeenCalled();
  });

  it('allows equal start and end timestamps', async () => {
    const created = { id: 'evt-1', title: validEvent.title };
    const prisma = {
      calendarEvent: {
        create: vi.fn().mockResolvedValue(created),
      },
    } as unknown as ConstructorParameters<typeof CalendarService>[0];

    const service = new CalendarService(prisma);
    const input = createEventSchema.parse({
      ...validEvent,
      startAt: '2026-07-22T14:00:00.000Z',
      endAt: '2026-07-22T14:00:00.000Z',
    });

    await expect(service.createEvent('org-1', 'user-org', input)).resolves.toBe(created);
  });

  it('maps invalid range failures to AppError.badRequest', () => {
    const err = AppError.badRequest('Event end must be after start', 'INVALID_EVENT_RANGE');
    expect(err.statusCode).toBe(400);
    expect(err.code).toBe('INVALID_EVENT_RANGE');
  });
});
