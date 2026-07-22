import { z } from "zod";

export const courseStatusSchema = z.enum([
  "DRAFT",
  "PUBLISHED",
  "ARCHIVED",
]);

export const courseLevelSchema = z.enum([
  "BEGINNER",
  "INTERMEDIATE",
  "ADVANCED",
]);

export const enrollmentStatusSchema = z.enum([
  "ENROLLED",
  "IN_PROGRESS",
  "COMPLETED",
  "DROPPED",
]);

export const courseSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  title: z.string().min(1).max(300),
  description: z.string().nullable().optional(),
  status: courseStatusSchema,
  level: courseLevelSchema.default("BEGINNER"),
  category: z.string().nullable().optional(),
  durationHours: z.number().nonnegative().nullable().optional(),
  instructorId: z.string().nullable().optional(),
});

export type Course = z.infer<typeof courseSchema>;

export const enrollmentSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  courseId: z.string().min(1),
  userId: z.string().min(1),
  status: enrollmentStatusSchema,
  progress: z.number().min(0).max(100).default(0),
  completedAt: z.string().datetime().nullable().optional(),
});

export type Enrollment = z.infer<typeof enrollmentSchema>;

export const lessonSchema = z.object({
  id: z.string().min(1),
  courseId: z.string().min(1),
  title: z.string().min(1).max(300),
  order: z.number().int().nonnegative(),
  durationMinutes: z.number().int().nonnegative().optional(),
  contentType: z.enum(["VIDEO", "ARTICLE", "QUIZ", "ASSIGNMENT"]).optional(),
});

export type Lesson = z.infer<typeof lessonSchema>;

export const createCourseSchema = z.object({
  title: z.string().min(1).max(300),
  description: z.string().max(5000).optional(),
  level: courseLevelSchema.default("BEGINNER"),
  category: z.string().max(100).optional(),
  durationHours: z.number().nonnegative().optional(),
});

export type CreateCourseInput = z.infer<typeof createCourseSchema>;
