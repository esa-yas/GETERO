import { z } from "zod";

export const notificationChannelSchema = z.enum([
  "IN_APP",
  "EMAIL",
  "SMS",
  "PUSH",
  "SLACK",
  "WEBHOOK",
]);

export const notificationStatusSchema = z.enum([
  "PENDING",
  "SENT",
  "DELIVERED",
  "READ",
  "FAILED",
  "CANCELLED",
]);

export const notificationPrioritySchema = z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]);

export const notificationSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  userId: z.string().min(1),
  channel: notificationChannelSchema,
  status: notificationStatusSchema,
  priority: notificationPrioritySchema.default("NORMAL"),
  title: z.string().min(1).max(300),
  body: z.string().max(5000).nullable().optional(),
  actionUrl: z.string().url().nullable().optional(),
  entityType: z.string().nullable().optional(),
  entityId: z.string().nullable().optional(),
  metadata: z.record(z.unknown()).default({}),
  readAt: z.string().datetime().nullable().optional(),
  sentAt: z.string().datetime().nullable().optional(),
  createdAt: z.string().datetime().optional(),
});

export type Notification = z.infer<typeof notificationSchema>;

export const createNotificationInputSchema = z.object({
  userId: z.string().min(1),
  channel: notificationChannelSchema.default("IN_APP"),
  priority: notificationPrioritySchema.default("NORMAL"),
  title: z.string().min(1).max(300),
  body: z.string().max(5000).optional(),
  actionUrl: z.string().url().optional(),
  entityType: z.string().optional(),
  entityId: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
  scheduleAt: z.string().datetime().optional(),
});

export type CreateNotificationInput = z.infer<typeof createNotificationInputSchema>;

export const notificationPreferenceSchema = z.object({
  userId: z.string().min(1),
  channel: notificationChannelSchema,
  category: z.string(),
  enabled: z.boolean(),
  quietHoursStart: z.string().regex(/^\d{2}:\d{2}$/).nullable().optional(),
  quietHoursEnd: z.string().regex(/^\d{2}:\d{2}$/).nullable().optional(),
});

export type NotificationPreference = z.infer<typeof notificationPreferenceSchema>;

export const notificationListQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: notificationStatusSchema.optional(),
  channel: notificationChannelSchema.optional(),
  unreadOnly: z.coerce.boolean().optional(),
  entityType: z.string().optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
});

export type NotificationListQuery = z.infer<typeof notificationListQuerySchema>;

export const bulkMarkReadSchema = z.object({
  ids: z.array(z.string()).min(1).max(100),
});

export const notificationTemplateSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  key: z.string().min(1).max(100),
  channel: notificationChannelSchema,
  subject: z.string().max(300).nullable().optional(),
  bodyTemplate: z.string().min(1),
  variables: z.array(z.string()).default([]),
  isActive: z.boolean().default(true),
});

export type NotificationTemplate = z.infer<typeof notificationTemplateSchema>;

export const notificationDigestSchema = z.object({
  userId: z.string(),
  period: z.enum(["daily", "weekly"]),
  categories: z.array(z.string()),
  includeRead: z.boolean().default(false),
  maxItems: z.number().int().min(1).max(50).default(20),
});
