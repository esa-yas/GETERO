import { z } from 'zod';
import { offsetPaginationSchema } from '../../utils/pagination.js';

export const listQuerySchema = offsetPaginationSchema.extend({
  search: z.string().optional(),
});

export const assignRoleSchema = z.object({
  userId: z.string().min(1),
  roleId: z.string().min(1),
});

export const unassignRoleSchema = z.object({
  userId: z.string().min(1),
  roleId: z.string().min(1),
});
