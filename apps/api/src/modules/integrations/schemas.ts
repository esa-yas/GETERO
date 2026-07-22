import { z } from 'zod';
import { offsetPaginationSchema } from '../../utils/pagination.js';

export const idParamsSchema = z.object({ id: z.string().min(1) });

export const apiKeyListSchema = offsetPaginationSchema.extend({
  includeRevoked: z.coerce.boolean().default(false),
});

export const createApiKeySchema = z.object({
  name: z.string().min(1).max(200),
  scopes: z.array(z.string().min(1)).default([]),
  expiresAt: z.string().datetime().optional(),
});
