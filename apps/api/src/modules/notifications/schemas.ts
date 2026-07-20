import { z } from 'zod';
import { offsetPaginationSchema } from '../../utils/pagination.js';

export const idParamsSchema = z.object({ id: z.string().min(1) });
export const listQuerySchema = offsetPaginationSchema.extend({
  unreadOnly: z.coerce.boolean().optional(),
});
