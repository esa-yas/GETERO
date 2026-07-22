import { z } from 'zod';
import { offsetPaginationSchema } from '../../utils/pagination.js';

export const idParamsSchema = z.object({ id: z.string().min(1) });
export const listSchema = offsetPaginationSchema.extend({
  search: z.string().optional(),
  status: z.string().optional(),
  courseId: z.string().optional(),
});

export const createCourseSchema = z.object({
  title: z.string().min(1).max(300),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/).optional(),
  description: z.string().max(5000).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
  thumbnailUrl: z.string().url().optional().or(z.literal('')),
  durationHours: z.number().nonnegative().optional(),
  instructorId: z.string().optional(),
});
export const updateCourseSchema = createCourseSchema.partial();

export const createLessonSchema = z.object({
  moduleId: z.string().min(1),
  title: z.string().min(1).max(300),
  content: z.string().optional(),
  contentType: z.string().default('markdown'),
  videoUrl: z.string().url().optional().or(z.literal('')),
  durationMins: z.number().int().nonnegative().optional(),
  position: z.number().int().nonnegative().optional(),
  isPublished: z.boolean().optional(),
});
export const updateLessonSchema = createLessonSchema.partial().omit({ moduleId: true });

export const createEnrollmentSchema = z.object({
  courseId: z.string().min(1),
  userId: z.string().min(1),
  status: z.enum(['ACTIVE', 'COMPLETED', 'DROPPED', 'SUSPENDED']).default('ACTIVE'),
});
export const updateEnrollmentSchema = z.object({
  status: z.enum(['ACTIVE', 'COMPLETED', 'DROPPED', 'SUSPENDED']).optional(),
});

export const createAssignmentSchema = z.object({
  courseId: z.string().min(1),
  title: z.string().min(1).max(300),
  description: z.string().max(5000).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'CLOSED']).default('DRAFT'),
  dueAt: z.string().datetime().optional(),
  maxScore: z.number().positive().optional(),
});
export const updateAssignmentSchema = createAssignmentSchema.partial().omit({ courseId: true });

export const createExamSchema = z.object({
  courseId: z.string().min(1),
  title: z.string().min(1).max(300),
  description: z.string().max(5000).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'CLOSED']).default('DRAFT'),
  durationMins: z.number().int().positive().optional(),
  passingScore: z.number().min(0).max(100).optional(),
  maxAttempts: z.number().int().positive().optional(),
});
export const updateExamSchema = createExamSchema.partial().omit({ courseId: true });

export const createCertificateSchema = z.object({
  courseId: z.string().min(1),
  userId: z.string().min(1),
  certificateNo: z.string().min(1).max(100).optional(),
  status: z.enum(['ISSUED', 'REVOKED', 'EXPIRED']).default('ISSUED'),
  expiresAt: z.string().datetime().optional(),
});
export const updateCertificateSchema = z.object({
  status: z.enum(['ISSUED', 'REVOKED', 'EXPIRED']).optional(),
  expiresAt: z.string().datetime().optional().nullable(),
});
