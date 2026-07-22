import { z } from 'zod';
import { offsetPaginationSchema } from '../../utils/pagination.js';

export const idParamsSchema = z.object({ id: z.string().min(1) });
export const eventAttendeeParamsSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1),
});

export const eventListSchema = offsetPaginationSchema.extend({
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  status: z.enum(['CONFIRMED', 'TENTATIVE', 'CANCELLED']).optional(),
  entityType: z.string().optional(),
  entityId: z.string().optional(),
});

export const createEventSchema = z.object({
  title: z.string().min(1).max(300),
  description: z.string().max(5000).optional(),
  location: z.string().max(500).optional(),
  meetingUrl: z.string().url().optional().or(z.literal('')),
  startAt: z.string().datetime(),
  endAt: z.string().datetime(),
  allDay: z.boolean().default(false),
  timezone: z.string().default('UTC'),
  status: z.enum(['CONFIRMED', 'TENTATIVE', 'CANCELLED']).default('CONFIRMED'),
  visibility: z.enum(['PUBLIC', 'PRIVATE', 'CONFIDENTIAL']).default('PRIVATE'),
  recurrenceRule: z.string().max(500).optional(),
  entityType: z.string().max(100).optional(),
  entityId: z.string().max(100).optional(),
  attendeeIds: z.array(z.string()).optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const updateEventSchema = createEventSchema.partial().omit({ attendeeIds: true });

export const addAttendeeSchema = z.object({
  userId: z.string().min(1),
  isOptional: z.boolean().default(false),
});

export const rsvpSchema = z.object({
  status: z.enum(['INVITED', 'ACCEPTED', 'DECLINED', 'TENTATIVE']),
});
