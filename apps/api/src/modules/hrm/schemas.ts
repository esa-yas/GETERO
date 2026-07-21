import { z } from 'zod';
import { offsetPaginationSchema } from '../../utils/pagination.js';

export const idParamsSchema = z.object({ id: z.string().min(1) });
export const listSchema = offsetPaginationSchema.extend({
  search: z.string().optional(),
  status: z.string().optional(),
});

export const createEmployeeSchema = z.object({
  userId: z.string().min(1),
  departmentId: z.string().optional(),
  employeeNumber: z.string().max(50).optional(),
  status: z.enum(['ACTIVE', 'ON_LEAVE', 'TERMINATED', 'PROBATION']).default('ACTIVE'),
  hireDate: z.string().datetime().optional(),
  managerId: z.string().optional(),
});
export const updateEmployeeSchema = createEmployeeSchema.partial().omit({ userId: true }).extend({
  terminationDate: z.string().datetime().optional().nullable(),
});

export const createAttendanceSchema = z.object({
  employeeId: z.string().min(1),
  date: z.string(),
  status: z.enum(['PRESENT', 'ABSENT', 'LATE', 'HALF_DAY', 'REMOTE', 'HOLIDAY']).default('PRESENT'),
  checkInAt: z.string().datetime().optional(),
  checkOutAt: z.string().datetime().optional(),
  notes: z.string().max(1000).optional(),
});
export const updateAttendanceSchema = createAttendanceSchema.partial();

export const createLeaveSchema = z.object({
  employeeId: z.string().min(1),
  type: z.enum(['ANNUAL', 'SICK', 'PERSONAL', 'PARENTAL', 'UNPAID', 'OTHER']),
  startDate: z.string(),
  endDate: z.string(),
  days: z.number().positive(),
  reason: z.string().max(2000).optional(),
});
export const updateLeaveSchema = z.object({
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']).optional(),
  reason: z.string().max(2000).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  days: z.number().positive().optional(),
});

export const createReviewSchema = z.object({
  employeeId: z.string().min(1),
  reviewerId: z.string().optional(),
  periodStart: z.string(),
  periodEnd: z.string(),
  status: z.enum(['DRAFT', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']).default('DRAFT'),
  overallRating: z.number().min(0).max(5).optional(),
  summary: z.string().max(5000).optional(),
  goals: z.array(z.unknown()).optional(),
});
export const updateReviewSchema = createReviewSchema.partial();

export const createSkillSchema = z.object({
  name: z.string().min(1).max(100),
  category: z.string().max(100).optional(),
  description: z.string().max(1000).optional(),
});
export const updateSkillSchema = createSkillSchema.partial();
