import { z } from 'zod';
import { offsetPaginationSchema } from '../../utils/pagination.js';

export const idParamsSchema = z.object({ id: z.string().min(1) });
export const listSchema = offsetPaginationSchema.extend({
  search: z.string().optional(),
  status: z.string().optional(),
  projectId: z.string().optional(),
});

export const createProjectSchema = z.object({
  name: z.string().min(1).max(300),
  code: z.string().max(50).optional(),
  description: z.string().max(5000).optional(),
  status: z
    .enum(['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED', 'ARCHIVED'])
    .default('PLANNING'),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  budget: z.number().nonnegative().optional(),
  currency: z.string().length(3).default('USD'),
});
export const updateProjectSchema = createProjectSchema.partial();

export const createTaskSchema = z.object({
  projectId: z.string().min(1),
  title: z.string().min(1).max(300),
  description: z.string().max(5000).optional(),
  status: z
    .enum(['BACKLOG', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE', 'CANCELLED'])
    .default('TODO'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  columnId: z.string().optional(),
  sprintId: z.string().optional(),
  milestoneId: z.string().optional(),
  parentId: z.string().optional(),
  estimateHours: z.number().nonnegative().optional(),
  dueDate: z.string().datetime().optional(),
  assigneeIds: z.array(z.string()).optional(),
});
export const updateTaskSchema = createTaskSchema.partial().omit({ projectId: true });

export const createSprintSchema = z.object({
  projectId: z.string().min(1),
  name: z.string().min(1).max(200),
  goal: z.string().max(2000).optional(),
  status: z.enum(['PLANNED', 'ACTIVE', 'COMPLETED', 'CANCELLED']).default('PLANNED'),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});
export const updateSprintSchema = createSprintSchema.partial().omit({ projectId: true });

export const createMilestoneSchema = z.object({
  projectId: z.string().min(1),
  name: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'MISSED', 'CANCELLED']).default('PENDING'),
  dueDate: z.string().datetime().optional(),
});
export const updateMilestoneSchema = createMilestoneSchema.partial().omit({ projectId: true });

export const createTimeEntrySchema = z.object({
  projectId: z.string().min(1),
  taskId: z.string().optional(),
  hours: z.number().positive(),
  date: z.string(),
  description: z.string().max(2000).optional(),
  billable: z.boolean().default(true),
});
export const updateTimeEntrySchema = createTimeEntrySchema.partial().omit({ projectId: true });
