import { z } from "zod";

export const employeeStatusSchema = z.enum([
  "ACTIVE",
  "ON_LEAVE",
  "TERMINATED",
  "PROBATION",
]);

export const leaveTypeSchema = z.enum([
  "VACATION",
  "SICK",
  "PERSONAL",
  "PARENTAL",
  "UNPAID",
  "OTHER",
]);

export const leaveStatusSchema = z.enum([
  "PENDING",
  "APPROVED",
  "REJECTED",
  "CANCELLED",
]);

export const employeeSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  userId: z.string().nullable().optional(),
  employeeNumber: z.string().nullable().optional(),
  status: employeeStatusSchema,
  title: z.string().nullable().optional(),
  departmentId: z.string().nullable().optional(),
  managerId: z.string().nullable().optional(),
  hireDate: z.string().datetime().nullable().optional(),
  terminationDate: z.string().datetime().nullable().optional(),
});

export type Employee = z.infer<typeof employeeSchema>;

export const leaveRequestSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  employeeId: z.string().min(1),
  type: leaveTypeSchema,
  status: leaveStatusSchema,
  startDate: z.string(),
  endDate: z.string(),
  days: z.number().positive(),
  reason: z.string().nullable().optional(),
  approverId: z.string().nullable().optional(),
});

export type LeaveRequest = z.infer<typeof leaveRequestSchema>;

export const createLeaveRequestSchema = z.object({
  employeeId: z.string().min(1),
  type: leaveTypeSchema,
  startDate: z.string(),
  endDate: z.string(),
  reason: z.string().max(2000).optional(),
});

export type CreateLeaveRequest = z.infer<typeof createLeaveRequestSchema>;

export const performanceReviewSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  employeeId: z.string().min(1),
  reviewerId: z.string().min(1),
  cycle: z.string().min(1),
  rating: z.number().min(0).max(5).nullable().optional(),
  status: z.enum(["DRAFT", "SUBMITTED", "CALIBRATED", "COMPLETE"]),
  summary: z.string().nullable().optional(),
});

export type PerformanceReview = z.infer<typeof performanceReviewSchema>;
