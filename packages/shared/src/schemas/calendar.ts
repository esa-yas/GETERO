import { z } from "zod";

export const calendarEventStatusSchema = z.enum([
  "CONFIRMED",
  "TENTATIVE",
  "CANCELLED",
]);

export const calendarVisibilitySchema = z.enum([
  "PUBLIC",
  "PRIVATE",
  "CONFIDENTIAL",
]);

export const attendeeStatusSchema = z.enum([
  "INVITED",
  "ACCEPTED",
  "DECLINED",
  "TENTATIVE",
]);

export const calendarEventSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  organizerId: z.string().min(1),
  title: z.string().min(1).max(300),
  description: z.string().nullable().optional(),
  location: z.string().nullable().optional(),
  meetingUrl: z.string().url().nullable().optional(),
  startAt: z.string().datetime(),
  endAt: z.string().datetime(),
  allDay: z.boolean(),
  timezone: z.string(),
  status: calendarEventStatusSchema,
  visibility: calendarVisibilitySchema,
  recurrenceRule: z.string().nullable().optional(),
  entityType: z.string().nullable().optional(),
  entityId: z.string().nullable().optional(),
});

export type CalendarEvent = z.infer<typeof calendarEventSchema>;

export const createCalendarEventSchema = z
  .object({
    title: z.string().min(1).max(300),
    description: z.string().max(5000).optional(),
    location: z.string().max(500).optional(),
    meetingUrl: z.string().url().optional().or(z.literal("")),
    startAt: z.string().datetime(),
    endAt: z.string().datetime(),
    allDay: z.boolean().default(false),
    timezone: z.string().default("UTC"),
    status: calendarEventStatusSchema.default("CONFIRMED"),
    visibility: calendarVisibilitySchema.default("PRIVATE"),
    recurrenceRule: z.string().max(500).optional(),
    entityType: z.string().max(100).optional(),
    entityId: z.string().max(100).optional(),
    attendeeIds: z.array(z.string()).optional(),
  })
  .refine((v) => new Date(v.endAt) >= new Date(v.startAt), {
    message: "endAt must be on or after startAt",
    path: ["endAt"],
  });

export type CreateCalendarEventInput = z.infer<typeof createCalendarEventSchema>;

export const eventAttendeeSchema = z.object({
  eventId: z.string().min(1),
  userId: z.string().min(1),
  status: attendeeStatusSchema,
  isOptional: z.boolean().default(false),
  respondedAt: z.string().datetime().nullable().optional(),
});

export type EventAttendee = z.infer<typeof eventAttendeeSchema>;
