import { z } from "zod";

export const billingIntervalSchema = z.enum(["MONTHLY", "QUARTERLY", "YEARLY"]);

export const subscriptionStatusSchema = z.enum([
  "TRIALING",
  "ACTIVE",
  "PAST_DUE",
  "CANCELED",
  "UNPAID",
  "PAUSED",
]);

export const invoiceStatusSchema = z.enum([
  "DRAFT",
  "OPEN",
  "PAID",
  "VOID",
  "UNCOLLECTIBLE",
  "REFUNDED",
]);

export const paymentStatusSchema = z.enum([
  "PENDING",
  "SUCCEEDED",
  "FAILED",
  "REFUNDED",
  "PARTIALLY_REFUNDED",
]);

export const planSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(2).max(64),
  name: z.string().min(1).max(200),
  description: z.string().nullable().optional(),
  interval: billingIntervalSchema,
  amountCents: z.number().int().nonnegative(),
  currency: z.string().length(3),
  trialDays: z.number().int().nonnegative(),
  seatLimit: z.number().int().positive().nullable().optional(),
  isPublic: z.boolean(),
  isActive: z.boolean(),
});

export type Plan = z.infer<typeof planSchema>;

export const subscriptionSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  planId: z.string().min(1),
  status: subscriptionStatusSchema,
  quantity: z.number().int().positive(),
  currentPeriodStart: z.string().datetime(),
  currentPeriodEnd: z.string().datetime(),
  cancelAtPeriodEnd: z.boolean(),
  trialEndsAt: z.string().datetime().nullable().optional(),
});

export type Subscription = z.infer<typeof subscriptionSchema>;

export const invoiceLineItemSchema = z.object({
  description: z.string().min(1).max(500),
  quantity: z.number().int().positive(),
  unitCents: z.number().int().nonnegative(),
  amountCents: z.number().int().nonnegative().optional(),
});

export const invoiceSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  number: z.string().min(1),
  status: invoiceStatusSchema,
  currency: z.string().length(3),
  subtotalCents: z.number().int().nonnegative(),
  taxCents: z.number().int().nonnegative(),
  totalCents: z.number().int().nonnegative(),
  amountPaidCents: z.number().int().nonnegative().optional(),
  dueAt: z.string().datetime().nullable().optional(),
  issuedAt: z.string().datetime().nullable().optional(),
  paidAt: z.string().datetime().nullable().optional(),
});

export type Invoice = z.infer<typeof invoiceSchema>;

export const billingSummarySchema = z.object({
  mrrCents: z.number().int().nonnegative(),
  arrCents: z.number().int().nonnegative(),
  outstandingInvoiceCount: z.number().int().nonnegative(),
  outstandingCents: z.number().int().nonnegative(),
  lifetimePaidCents: z.number().int().nonnegative(),
});

export type BillingSummary = z.infer<typeof billingSummarySchema>;

/** Convert plan amount to monthly recurring revenue cents. */
export function toMonthlyCents(
  amountCents: number,
  interval: z.infer<typeof billingIntervalSchema>,
  quantity = 1,
): number {
  const perUnit =
    interval === "YEARLY"
      ? amountCents / 12
      : interval === "QUARTERLY"
        ? amountCents / 3
        : amountCents;
  return Math.round(perUnit * quantity);
}
