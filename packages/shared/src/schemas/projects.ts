import { z } from "zod";

export const projectStatusSchema = z.enum([
  "PLANNING",
  "ACTIVE",
  "AT_RISK",
  "ON_HOLD",
  "COMPLETED",
  "CANCELLED",
]);

export const taskStatusSchema = z.enum([
  "TODO",
  "IN_PROGRESS",
  "IN_REVIEW",
  "DONE",
  "BLOCKED",
  "CANCELLED",
]);

export const taskPrioritySchema = z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]);

export const projectSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  name: z.string().min(1).max(300),
  description: z.string().nullable().optional(),
  status: projectStatusSchema,
  ownerId: z.string().nullable().optional(),
  startDate: z.string().nullable().optional(),
  dueDate: z.string().nullable().optional(),
  progress: z.number().min(0).max(100).optional(),
});

export type Project = z.infer<typeof projectSchema>;

export const taskSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  projectId: z.string().min(1),
  title: z.string().min(1).max(300),
  description: z.string().nullable().optional(),
  status: taskStatusSchema,
  priority: taskPrioritySchema.default("MEDIUM"),
  assigneeId: z.string().nullable().optional(),
  dueDate: z.string().nullable().optional(),
  estimateHours: z.number().nonnegative().nullable().optional(),
});

export type Task = z.infer<typeof taskSchema>;

export const createProjectSchema = z.object({
  name: z.string().min(1).max(300),
  description: z.string().max(5000).optional(),
  status: projectStatusSchema.default("PLANNING"),
  startDate: z.string().optional(),
  dueDate: z.string().optional(),
  memberIds: z.array(z.string()).optional(),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;

export const createTaskSchema = z.object({
  title: z.string().min(1).max(300),
  description: z.string().max(5000).optional(),
  status: taskStatusSchema.default("TODO"),
  priority: taskPrioritySchema.default("MEDIUM"),
  assigneeId: z.string().optional(),
  dueDate: z.string().optional(),
  estimateHours: z.number().nonnegative().optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
