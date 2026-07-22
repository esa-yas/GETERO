import { z } from 'zod';
import { offsetPaginationSchema } from '../../utils/pagination.js';

export const idParamsSchema = z.object({ id: z.string().min(1) });

const billingInterval = z.enum(['MONTHLY', 'QUARTERLY', 'YEARLY']);

// ---------------------------------------------------------------------------
// Plans
// ---------------------------------------------------------------------------
export const planListSchema = offsetPaginationSchema.extend({
  isPublic: z.coerce.boolean().optional(),
  isActive: z.coerce.boolean().optional(),
});

export const createPlanSchema = z.object({
  code: z.string().min(2).max(64).regex(/^[a-z0-9-]+$/),
  name: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  interval: billingInterval.default('MONTHLY'),
  amountCents: z.number().int().nonnegative().default(0),
  currency: z.string().length(3).default('USD'),
  trialDays: z.number().int().nonnegative().max(365).default(14),
  seatLimit: z.number().int().positive().optional(),
  features: z.record(z.unknown()).optional(),
  isPublic: z.boolean().default(true),
  isActive: z.boolean().default(true),
});

export const updatePlanSchema = createPlanSchema.partial().omit({ code: true });

// ---------------------------------------------------------------------------
// Subscriptions
// ---------------------------------------------------------------------------
export const subscriptionListSchema = offsetPaginationSchema.extend({
  status: z
    .enum(['TRIALING', 'ACTIVE', 'PAST_DUE', 'CANCELED', 'UNPAID', 'PAUSED'])
    .optional(),
});

export const createSubscriptionSchema = z.object({
  planId: z.string().min(1),
  quantity: z.number().int().positive().default(1),
  currentPeriodStart: z.string().datetime().optional(),
  currentPeriodEnd: z.string().datetime().optional(),
  trialEndsAt: z.string().datetime().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const updateSubscriptionSchema = z.object({
  planId: z.string().optional(),
  quantity: z.number().int().positive().optional(),
  status: z
    .enum(['TRIALING', 'ACTIVE', 'PAST_DUE', 'CANCELED', 'UNPAID', 'PAUSED'])
    .optional(),
  currentPeriodEnd: z.string().datetime().optional(),
  cancelAtPeriodEnd: z.boolean().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const cancelSubscriptionSchema = z.object({
  atPeriodEnd: z.boolean().default(true),
});

// ---------------------------------------------------------------------------
// Invoices
// ---------------------------------------------------------------------------
export const invoiceListSchema = offsetPaginationSchema.extend({
  status: z
    .enum(['DRAFT', 'OPEN', 'PAID', 'VOID', 'UNCOLLECTIBLE', 'REFUNDED'])
    .optional(),
  subscriptionId: z.string().optional(),
});

export const invoiceLineItemSchema = z.object({
  description: z.string().min(1).max(500),
  quantity: z.number().int().positive().default(1),
  unitCents: z.number().int().nonnegative().default(0),
});

export const createInvoiceSchema = z.object({
  subscriptionId: z.string().optional(),
  currency: z.string().length(3).default('USD'),
  taxRate: z.number().min(0).max(1).default(0),
  dueAt: z.string().datetime().optional(),
  notes: z.string().max(2000).optional(),
  lineItems: z.array(invoiceLineItemSchema).min(1),
  metadata: z.record(z.unknown()).optional(),
});

export const payInvoiceSchema = z.object({
  method: z
    .enum(['CARD', 'BANK_TRANSFER', 'INVOICE', 'WALLET', 'OTHER'])
    .default('CARD'),
  externalRef: z.string().optional(),
});

// ---------------------------------------------------------------------------
// Payments
// ---------------------------------------------------------------------------
export const paymentListSchema = offsetPaginationSchema.extend({
  status: z
    .enum(['PENDING', 'SUCCEEDED', 'FAILED', 'REFUNDED', 'PARTIALLY_REFUNDED'])
    .optional(),
});

export const createPaymentSchema = z.object({
  invoiceId: z.string().optional(),
  amountCents: z.number().int().positive(),
  currency: z.string().length(3).default('USD'),
  method: z
    .enum(['CARD', 'BANK_TRANSFER', 'INVOICE', 'WALLET', 'OTHER'])
    .default('CARD'),
  externalRef: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});

// ---------------------------------------------------------------------------
// Usage
// ---------------------------------------------------------------------------
export const usageListSchema = offsetPaginationSchema.extend({
  metric: z.string().optional(),
  subscriptionId: z.string().optional(),
});

export const createUsageSchema = z.object({
  subscriptionId: z.string().optional(),
  metric: z.string().min(1).max(100),
  quantity: z.number().int().nonnegative(),
  recordedAt: z.string().datetime().optional(),
  metadata: z.record(z.unknown()).optional(),
});
