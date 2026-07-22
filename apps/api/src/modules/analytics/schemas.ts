import { z } from 'zod';
import { offsetPaginationSchema } from '../../utils/pagination.js';

export const idParamsSchema = z.object({ id: z.string().min(1) });
export const listSchema = offsetPaginationSchema;

export const createDashboardSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  layout: z.record(z.unknown()).optional(),
  isDefault: z.boolean().optional(),
});
export const updateDashboardSchema = createDashboardSchema.partial();

export const metricsQuerySchema = z.object({
  keys: z.string().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
});
