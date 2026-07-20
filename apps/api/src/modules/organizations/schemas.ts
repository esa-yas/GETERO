import { z } from 'zod';
import { offsetPaginationSchema } from '../../utils/pagination.js';

export const createOrganizationSchema = z.object({
  name: z.string().min(2).max(200),
  slug: z.string().min(2).max(64).regex(/^[a-z0-9-]+$/).optional(),
});

export const updateOrganizationSchema = z.object({
  name: z.string().min(2).max(200).optional(),
  status: z.enum(['ACTIVE', 'SUSPENDED', 'TRIAL']).optional(),
});

export const createDepartmentSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  parentId: z.string().optional(),
  managerId: z.string().optional(),
});

export const updateDepartmentSchema = createDepartmentSchema.partial();

export const createTeamSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  departmentId: z.string().optional(),
  leadId: z.string().optional(),
});

export const updateTeamSchema = createTeamSchema.partial();

export const createInvitationSchema = z.object({
  email: z.string().email(),
  roleId: z.string().min(1),
});

export const listQuerySchema = offsetPaginationSchema.extend({
  search: z.string().optional(),
});
