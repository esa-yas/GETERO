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
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
  description: z.string().max(5000).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
  thumbnailUrl: z.string().url().optional(),
  durationHours: z.number().nonnegative().optional(),
});
export const updateCourseSchema = createCourseSchema.partial();

export const createLessonSchema = z.object({
  moduleId: z.string().min(1),
  title: z.string().min(1).max(300),
  content: z.string().optional(),
  contentType: z.string().default('markdown'),
  videoUrl: z.string().url().optional(),
  durationMins: z.number().int().nonnegative().optional(),
  position: z.number().int().nonnegative().optional(),
  isPublished: z.boolean().optional(),
});

export const createEnrollmentSchema = z.object({
  courseId: z.string().min(1),
  userId: z.string().min(1),
});

export const createAssignmentSchema = z.object({
  courseId: z.string().min(1),
  title: z.string().min(1).max(300),
  description: z.string().max(5000).optional(),
  dueAt: z.string().datetime().optional(),
  maxScore: z.number().positive().optional(),
});

export const createExamSchema = z.object({
  courseId: z.string().min(1),
  title: z.string().min(1).max(300),
  description: z.string().max(5000).optional(),
  durationMins: z.number().int().positive().optional(),
  passingScore: z.number().min(0).max(100).optional(),
});
