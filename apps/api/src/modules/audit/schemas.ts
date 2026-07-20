import { z } from 'zod';
import { offsetPaginationSchema } from '../../utils/pagination.js';

export const auditQuerySchema = offsetPaginationSchema.extend({
  action: z.string().optional(),
  entityType: z.string().optional(),
  entityId: z.string().optional(),
  userId: z.string().optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
});
