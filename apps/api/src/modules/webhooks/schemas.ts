import { z } from 'zod';
import { offsetPaginationSchema } from '../../utils/pagination.js';

export const idParamsSchema = z.object({ id: z.string().min(1) });

export const endpointListSchema = offsetPaginationSchema.extend({
  isActive: z.coerce.boolean().optional(),
});

export const createEndpointSchema = z.object({
  url: z.string().url(),
  events: z.array(z.string().min(1)).min(1),
  description: z.string().max(1000).optional(),
  isActive: z.boolean().default(true),
});

export const updateEndpointSchema = z.object({
  url: z.string().url().optional(),
  events: z.array(z.string().min(1)).optional(),
  description: z.string().max(1000).optional(),
  isActive: z.boolean().optional(),
});

export const deliveryListSchema = offsetPaginationSchema.extend({
  endpointId: z.string().optional(),
  status: z.enum(['PENDING', 'SUCCESS', 'FAILED', 'RETRYING']).optional(),
});

export const testDeliverySchema = z.object({
  endpointId: z.string().min(1),
  event: z.string().min(1).default('ping'),
  payload: z.record(z.unknown()).optional(),
});
