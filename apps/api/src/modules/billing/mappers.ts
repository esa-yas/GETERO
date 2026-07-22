import type {
  Invoice,
  InvoiceLineItem,
  Payment,
  Plan,
  Subscription,
  UsageRecord,
} from '@getero/database';
import { formatMoney } from '../../utils/money.js';

// ---------------------------------------------------------------------------
// Response DTOs (API-facing, ISO dates, no Prisma internals)
// ---------------------------------------------------------------------------

export interface PlanDto {
  id: string;
  organizationId: string | null;
  code: string;
  name: string;
  description: string | null;
  interval: Plan['interval'];
  amountCents: number;
  amountFormatted: string;
  currency: string;
  trialDays: number;
  seatLimit: number | null;
  features: Record<string, unknown>;
  isPublic: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionDto {
  id: string;
  organizationId: string;
  planId: string;
  status: Subscription['status'];
  quantity: number;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  trialEndsAt: string | null;
  cancelAtPeriodEnd: boolean;
  canceledAt: string | null;
  externalRef: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  plan?: PlanDto;
}

export interface InvoiceLineItemDto {
  id: string;
  description: string;
  quantity: number;
  unitCents: number;
  unitFormatted: string;
  amountCents: number;
  amountFormatted: string;
}

export interface InvoiceDto {
  id: string;
  organizationId: string;
  subscriptionId: string | null;
  number: string;
  status: Invoice['status'];
  currency: string;
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
  amountPaidCents: number;
  balanceDueCents: number;
  subtotalFormatted: string;
  totalFormatted: string;
  dueAt: string | null;
  issuedAt: string | null;
  paidAt: string | null;
  notes: string | null;
  metadata: Record<string, unknown>;
  lineItems?: InvoiceLineItemDto[];
  createdAt: string;
  updatedAt: string;
}

export interface PaymentDto {
  id: string;
  organizationId: string;
  invoiceId: string | null;
  amountCents: number;
  amountFormatted: string;
  currency: string;
  status: Payment['status'];
  method: Payment['method'];
  externalRef: string | null;
  failureReason: string | null;
  processedAt: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface UsageRecordDto {
  id: string;
  organizationId: string;
  subscriptionId: string | null;
  metric: string;
  quantity: number;
  recordedAt: string;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface BillingSummaryDto {
  mrrCents: number;
  arrCents: number;
  mrrFormatted: string;
  outstandingCents: number;
  outstandingFormatted: string;
  activeSubscriptions: number;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toIso(date: Date | null | undefined): string | null {
  return date ? date.toISOString() : null;
}

function asRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

// ---------------------------------------------------------------------------
// Mappers
// ---------------------------------------------------------------------------

export function mapPlan(plan: Plan): PlanDto {
  return {
    id: plan.id,
    organizationId: plan.organizationId,
    code: plan.code,
    name: plan.name,
    description: plan.description,
    interval: plan.interval,
    amountCents: plan.amountCents,
    amountFormatted: formatMoney(plan.amountCents, { currency: plan.currency }),
    currency: plan.currency,
    trialDays: plan.trialDays,
    seatLimit: plan.seatLimit,
    features: asRecord(plan.features),
    isPublic: plan.isPublic,
    isActive: plan.isActive,
    createdAt: plan.createdAt.toISOString(),
    updatedAt: plan.updatedAt.toISOString(),
  };
}

export function mapSubscription(
  subscription: Subscription & { plan?: Plan | null },
): SubscriptionDto {
  return {
    id: subscription.id,
    organizationId: subscription.organizationId,
    planId: subscription.planId,
    status: subscription.status,
    quantity: subscription.quantity,
    currentPeriodStart: subscription.currentPeriodStart.toISOString(),
    currentPeriodEnd: subscription.currentPeriodEnd.toISOString(),
    trialEndsAt: toIso(subscription.trialEndsAt),
    cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
    canceledAt: toIso(subscription.canceledAt),
    externalRef: subscription.externalRef,
    metadata: asRecord(subscription.metadata),
    createdAt: subscription.createdAt.toISOString(),
    updatedAt: subscription.updatedAt.toISOString(),
    ...(subscription.plan ? { plan: mapPlan(subscription.plan) } : {}),
  };
}

export function mapInvoiceLineItem(
  item: InvoiceLineItem,
  currency: string,
): InvoiceLineItemDto {
  return {
    id: item.id,
    description: item.description,
    quantity: item.quantity,
    unitCents: item.unitCents,
    unitFormatted: formatMoney(item.unitCents, { currency }),
    amountCents: item.amountCents,
    amountFormatted: formatMoney(item.amountCents, { currency }),
  };
}

export function mapInvoice(
  invoice: Invoice & { lineItems?: InvoiceLineItem[] },
): InvoiceDto {
  const balanceDueCents = Math.max(0, invoice.totalCents - invoice.amountPaidCents);
  return {
    id: invoice.id,
    organizationId: invoice.organizationId,
    subscriptionId: invoice.subscriptionId,
    number: invoice.number,
    status: invoice.status,
    currency: invoice.currency,
    subtotalCents: invoice.subtotalCents,
    taxCents: invoice.taxCents,
    totalCents: invoice.totalCents,
    amountPaidCents: invoice.amountPaidCents,
    balanceDueCents,
    subtotalFormatted: formatMoney(invoice.subtotalCents, { currency: invoice.currency }),
    totalFormatted: formatMoney(invoice.totalCents, { currency: invoice.currency }),
    dueAt: toIso(invoice.dueAt),
    issuedAt: toIso(invoice.issuedAt),
    paidAt: toIso(invoice.paidAt),
    notes: invoice.notes,
    metadata: asRecord(invoice.metadata),
    ...(invoice.lineItems
      ? { lineItems: invoice.lineItems.map((li) => mapInvoiceLineItem(li, invoice.currency)) }
      : {}),
    createdAt: invoice.createdAt.toISOString(),
    updatedAt: invoice.updatedAt.toISOString(),
  };
}

export function mapPayment(payment: Payment): PaymentDto {
  return {
    id: payment.id,
    organizationId: payment.organizationId,
    invoiceId: payment.invoiceId,
    amountCents: payment.amountCents,
    amountFormatted: formatMoney(payment.amountCents, { currency: payment.currency }),
    currency: payment.currency,
    status: payment.status,
    method: payment.method,
    externalRef: payment.externalRef,
    failureReason: payment.failureReason,
    processedAt: toIso(payment.processedAt),
    metadata: asRecord(payment.metadata),
    createdAt: payment.createdAt.toISOString(),
    updatedAt: payment.updatedAt.toISOString(),
  };
}

export function mapUsageRecord(record: UsageRecord): UsageRecordDto {
  return {
    id: record.id,
    organizationId: record.organizationId,
    subscriptionId: record.subscriptionId,
    metric: record.metric,
    quantity: record.quantity,
    recordedAt: record.recordedAt.toISOString(),
    metadata: asRecord(record.metadata),
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export function mapBillingSummary(input: {
  mrrCents: number;
  outstandingCents: number;
  activeSubscriptions: number;
  currency?: string;
}): BillingSummaryDto {
  const currency = input.currency ?? 'USD';
  const arrCents = input.mrrCents * 12;
  return {
    mrrCents: input.mrrCents,
    arrCents,
    mrrFormatted: formatMoney(input.mrrCents, { currency }),
    outstandingCents: input.outstandingCents,
    outstandingFormatted: formatMoney(input.outstandingCents, { currency }),
    activeSubscriptions: input.activeSubscriptions,
  };
}
