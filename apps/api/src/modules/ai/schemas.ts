import { z } from 'zod';
import { offsetPaginationSchema } from '../../utils/pagination.js';

export const idParamsSchema = z.object({ id: z.string().min(1) });
export const listQuerySchema = offsetPaginationSchema.extend({
  search: z.string().optional(),
});

export const createConversationSchema = z.object({
  title: z.string().max(300).optional(),
  message: z.string().min(1).max(20000),
  context: z.record(z.unknown()).optional(),
});

export const sendMessageSchema = z.object({
  message: z.string().min(1).max(20000),
});
