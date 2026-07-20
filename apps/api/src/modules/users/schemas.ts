import { z } from 'zod';
import { offsetPaginationSchema } from '../../utils/pagination.js';

export const listUsersQuerySchema = offsetPaginationSchema.extend({
  search: z.string().optional(),
});
