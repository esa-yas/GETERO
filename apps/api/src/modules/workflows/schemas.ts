import { z } from 'zod';
import { offsetPaginationSchema } from '../../utils/pagination.js';

export const idParamsSchema = z.object({ id: z.string().min(1) });

export const definitionListSchema = offsetPaginationSchema.extend({
  status: z.enum(['DRAFT', 'ACTIVE', 'PAUSED', 'ARCHIVED']).optional(),
});

export const createDefinitionSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  trigger: z.record(z.unknown()).default({}),
  definition: z.record(z.unknown()).default({}),
});

export const updateDefinitionSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional(),
  trigger: z.record(z.unknown()).optional(),
  definition: z.record(z.unknown()).optional(),
});

export const runListSchema = offsetPaginationSchema.extend({
  workflowId: z.string().optional(),
  status: z.enum(['PENDING', 'RUNNING', 'SUCCEEDED', 'FAILED', 'CANCELLED']).optional(),
});

export const runWorkflowSchema = z.object({
  input: z.record(z.unknown()).default({}),
});
