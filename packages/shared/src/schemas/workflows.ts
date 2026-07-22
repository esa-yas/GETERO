import { z } from "zod";

export const workflowStatusSchema = z.enum(["DRAFT", "ACTIVE", "PAUSED", "ARCHIVED"]);

export const workflowRunStatusSchema = z.enum([
  "PENDING",
  "RUNNING",
  "SUCCEEDED",
  "FAILED",
  "CANCELLED",
  "TIMED_OUT",
]);

export const workflowTriggerTypeSchema = z.enum([
  "manual",
  "schedule",
  "webhook",
  "event",
  "entity_change",
]);

export const workflowStepTypeSchema = z.enum([
  "action",
  "condition",
  "delay",
  "parallel",
  "loop",
  "ai_task",
  "notification",
  "http_request",
]);

export const workflowStepSchema = z.object({
  id: z.string().min(1),
  type: workflowStepTypeSchema,
  name: z.string().min(1).max(200),
  config: z.record(z.unknown()).default({}),
  onSuccess: z.string().nullable().optional(),
  onFailure: z.string().nullable().optional(),
  timeoutMs: z.number().int().positive().optional(),
});

export type WorkflowStep = z.infer<typeof workflowStepSchema>;

export const workflowTriggerSchema = z.object({
  type: workflowTriggerTypeSchema,
  config: z.record(z.unknown()).default({}),
});

export type WorkflowTrigger = z.infer<typeof workflowTriggerSchema>;

export const workflowDefinitionSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  name: z.string().min(1).max(200),
  description: z.string().max(2000).nullable().optional(),
  status: workflowStatusSchema,
  version: z.number().int().positive(),
  trigger: workflowTriggerSchema,
  steps: z.array(workflowStepSchema).default([]),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
});

export type WorkflowDefinition = z.infer<typeof workflowDefinitionSchema>;

export const createWorkflowInputSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  trigger: workflowTriggerSchema,
  steps: z.array(workflowStepSchema).min(1),
});

export type CreateWorkflowInput = z.infer<typeof createWorkflowInputSchema>;

export const workflowRunSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  workflowId: z.string().min(1),
  status: workflowRunStatusSchema,
  input: z.record(z.unknown()).default({}),
  output: z.record(z.unknown()).nullable().optional(),
  error: z.string().nullable().optional(),
  startedAt: z.string().datetime().nullable().optional(),
  finishedAt: z.string().datetime().nullable().optional(),
  createdAt: z.string().datetime().optional(),
});

export type WorkflowRun = z.infer<typeof workflowRunSchema>;

export const runWorkflowInputSchema = z.object({
  input: z.record(z.unknown()).default({}),
  idempotencyKey: z.string().max(100).optional(),
});

export type RunWorkflowInput = z.infer<typeof runWorkflowInputSchema>;

export const workflowEventSchema = z.object({
  runId: z.string().min(1),
  stepId: z.string().nullable().optional(),
  event: z.enum(["step_started", "step_completed", "step_failed", "run_completed"]),
  timestamp: z.string().datetime(),
  data: z.record(z.unknown()).default({}),
});

export type WorkflowEvent = z.infer<typeof workflowEventSchema>;
