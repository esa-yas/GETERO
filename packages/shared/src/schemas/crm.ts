import { z } from "zod";

export const customerStatusSchema = z.enum([
  "PROSPECT",
  "ACTIVE",
  "INACTIVE",
  "CHURNED",
]);

export const leadStatusSchema = z.enum([
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "UNQUALIFIED",
  "CONVERTED",
  "LOST",
]);

export const dealStatusSchema = z.enum([
  "OPEN",
  "WON",
  "LOST",
]);

export const customerSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  name: z.string().min(1).max(300),
  legalName: z.string().max(300).nullable().optional(),
  website: z.string().url().nullable().optional(),
  industry: z.string().max(100).nullable().optional(),
  size: z.string().max(50).nullable().optional(),
  status: customerStatusSchema,
  ownerId: z.string().nullable().optional(),
  annualRevenue: z.number().nonnegative().nullable().optional(),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
});

export type Customer = z.infer<typeof customerSchema>;

export const createCustomerInputSchema = z.object({
  name: z.string().min(1).max(300),
  legalName: z.string().max(300).optional(),
  website: z.string().url().optional().or(z.literal("")),
  industry: z.string().max(100).optional(),
  size: z.string().max(50).optional(),
  status: customerStatusSchema.default("PROSPECT"),
  ownerId: z.string().optional(),
  annualRevenue: z.number().nonnegative().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export type CreateCustomerInput = z.infer<typeof createCustomerInputSchema>;

export const leadSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  title: z.string().min(1).max(300),
  status: leadStatusSchema,
  source: z.string().nullable().optional(),
  score: z.number().int().min(0).max(100).nullable().optional(),
  estimatedValue: z.number().nonnegative().nullable().optional(),
  ownerId: z.string().nullable().optional(),
  customerId: z.string().nullable().optional(),
});

export type Lead = z.infer<typeof leadSchema>;

export const dealSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  name: z.string().min(1).max(300),
  status: dealStatusSchema,
  amount: z.number().nonnegative().nullable().optional(),
  probability: z.number().int().min(0).max(100).nullable().optional(),
  customerId: z.string().nullable().optional(),
  ownerId: z.string().nullable().optional(),
  closedAt: z.string().datetime().nullable().optional(),
});

export type Deal = z.infer<typeof dealSchema>;

export const crmPipelineStageSchema = z.object({
  id: z.string(),
  name: z.string(),
  order: z.number().int().nonnegative(),
  probability: z.number().int().min(0).max(100).optional(),
});

export type CrmPipelineStage = z.infer<typeof crmPipelineStageSchema>;
