import { z } from 'zod';
import { offsetPaginationSchema } from '../../utils/pagination.js';

export const notificationChannelSchema = z.enum(['IN_APP', 'EMAIL', 'PUSH', 'SMS']);
export const notificationStatusSchema = z.enum(['PENDING', 'SENT', 'READ', 'FAILED']);

export const idParamsSchema = z.object({ id: z.string().min(1) });

export const listQuerySchema = offsetPaginationSchema.extend({
  unreadOnly: z.coerce.boolean().optional(),
  status: notificationStatusSchema.optional(),
  channel: notificationChannelSchema.optional(),
});

export const createNotificationSchema = z.object({
  userId: z.string().min(1),
  channel: notificationChannelSchema.default('IN_APP'),
  title: z.string().min(1).max(200),
  body: z.string().max(4000).optional(),
  link: z.string().url().max(2048).optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const markReadSchema = z.object({
  readAt: z.string().datetime().optional(),
});

export const unreadCountQuerySchema = z.object({
  channel: notificationChannelSchema.optional(),
});
