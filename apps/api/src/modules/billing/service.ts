import type { PrismaClient, Prisma } from '@getero/database';
import type { z } from 'zod';
import { AppError } from '../../utils/errors.js';
import { buildOffsetPage, offsetArgs } from '../../utils/pagination.js';
import type {
  createInvoiceSchema,
  createPaymentSchema,
  createPlanSchema,
  createSubscriptionSchema,
  createUsageSchema,
  invoiceListSchema,
  payInvoiceSchema,
  paymentListSchema,
  planListSchema,
  subscriptionListSchema,
  updatePlanSchema,
  updateSubscriptionSchema,
  usageListSchema,
} from './schemas.js';

function asJson(value: unknown): Prisma.InputJsonValue | undefined {
  if (value === undefined) return undefined;
  return value as Prisma.InputJsonValue;
}

/** Compute invoice monetary totals from line items and a tax rate (0..1). */
export function computeInvoiceTotals(
  lineItems: Array<{ quantity: number; unitCents: number }>,
  taxRate: number,
): { subtotalCents: number; taxCents: number; totalCents: number } {
  const subtotalCents = lineItems.reduce(
    (sum, li) => sum + li.quantity * li.unitCents,
    0,
  );
  const taxCents = Math.round(subtotalCents * taxRate);
  return { subtotalCents, taxCents, totalCents: subtotalCents + taxCents };
}

/** Normalize a plan's recurring amount to a monthly cents figure (MRR). */
export function monthlyRecurringCents(
  amountCents: number,
  interval: 'MONTHLY' | 'QUARTERLY' | 'YEARLY',
  quantity: number,
): number {
  const perUnit =
    interval === 'YEARLY'
      ? amountCents / 12
      : interval === 'QUARTERLY'
        ? amountCents / 3
        : amountCents;
  return Math.round(perUnit * quantity);
}

export class BillingService {
  constructor(private readonly prisma: PrismaClient) {}

  // -------------------------------------------------------------------------
  // Plans
  // -------------------------------------------------------------------------
  async listPlans(organizationId: string, query: z.infer<typeof planListSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where: Prisma.PlanWhereInput = {
      OR: [{ organizationId }, { organizationId: null }],
      ...(query.isPublic !== undefined ? { isPublic: query.isPublic } : {}),
      ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.plan.findMany({ where, skip, take, orderBy: { amountCents: 'asc' } }),
      this.prisma.plan.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createPlan(organizationId: string, input: z.infer<typeof createPlanSchema>) {
    const existing = await this.prisma.plan.findUnique({ where: { code: input.code } });
    if (existing) throw AppError.conflict('Plan code already exists', 'PLAN_CODE_TAKEN');
    return this.prisma.plan.create({
      data: {
        organizationId,
        code: input.code,
        name: input.name,
        description: input.description,
        interval: input.interval,
        amountCents: input.amountCents,
        currency: input.currency,
        trialDays: input.trialDays,
        seatLimit: input.seatLimit,
        features: asJson(input.features) ?? {},
        isPublic: input.isPublic,
        isActive: input.isActive,
      },
    });
  }

  async getPlan(organizationId: string, id: string) {
    const plan = await this.prisma.plan.findFirst({
      where: { id, OR: [{ organizationId }, { organizationId: null }] },
    });
    if (!plan) throw AppError.notFound('Plan not found');
    return plan;
  }

  async updatePlan(
    organizationId: string,
    id: string,
    input: z.infer<typeof updatePlanSchema>,
  ) {
    const plan = await this.getPlan(organizationId, id);
    if (plan.organizationId === null) {
      throw AppError.forbidden('Global plans cannot be modified by a tenant', 'PLAN_READONLY');
    }
    return this.prisma.plan.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        ...(input.interval !== undefined ? { interval: input.interval } : {}),
        ...(input.amountCents !== undefined ? { amountCents: input.amountCents } : {}),
        ...(input.currency !== undefined ? { currency: input.currency } : {}),
        ...(input.trialDays !== undefined ? { trialDays: input.trialDays } : {}),
        ...(input.seatLimit !== undefined ? { seatLimit: input.seatLimit } : {}),
        ...(input.features !== undefined ? { features: asJson(input.features) } : {}),
        ...(input.isPublic !== undefined ? { isPublic: input.isPublic } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      },
    });
  }

  // -------------------------------------------------------------------------
  // Subscriptions
  // -------------------------------------------------------------------------
  async listSubscriptions(
    organizationId: string,
    query: z.infer<typeof subscriptionListSchema>,
  ) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where: Prisma.SubscriptionWhereInput = {
      organizationId,
      ...(query.status ? { status: query.status } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.subscription.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: query.sortOrder },
        include: { plan: true },
      }),
      this.prisma.subscription.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createSubscription(
    organizationId: string,
    input: z.infer<typeof createSubscriptionSchema>,
  ) {
    const plan = await this.getPlan(organizationId, input.planId);
    const start = input.currentPeriodStart ? new Date(input.currentPeriodStart) : new Date();
    let end: Date;
    if (input.currentPeriodEnd) {
      end = new Date(input.currentPeriodEnd);
    } else {
      end = new Date(start);
      if (plan.interval === 'YEARLY') end.setFullYear(end.getFullYear() + 1);
      else if (plan.interval === 'QUARTERLY') end.setMonth(end.getMonth() + 3);
      else end.setMonth(end.getMonth() + 1);
    }
    return this.prisma.subscription.create({
      data: {
        organizationId,
        planId: plan.id,
        status: plan.trialDays > 0 ? 'TRIALING' : 'ACTIVE',
        quantity: input.quantity,
        currentPeriodStart: start,
        currentPeriodEnd: end,
        trialEndsAt: input.trialEndsAt ? new Date(input.trialEndsAt) : undefined,
        metadata: asJson(input.metadata) ?? {},
      },
      include: { plan: true },
    });
  }

  async getSubscription(organizationId: string, id: string) {
    const sub = await this.prisma.subscription.findFirst({
      where: { id, organizationId },
      include: { plan: true, invoices: { orderBy: { createdAt: 'desc' }, take: 10 } },
    });
    if (!sub) throw AppError.notFound('Subscription not found');
    return sub;
  }

  async updateSubscription(
    organizationId: string,
    id: string,
    input: z.infer<typeof updateSubscriptionSchema>,
  ) {
    await this.getSubscription(organizationId, id);
    return this.prisma.subscription.update({
      where: { id },
      data: {
        ...(input.planId !== undefined ? { planId: input.planId } : {}),
        ...(input.quantity !== undefined ? { quantity: input.quantity } : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.currentPeriodEnd !== undefined
          ? { currentPeriodEnd: new Date(input.currentPeriodEnd) }
          : {}),
        ...(input.cancelAtPeriodEnd !== undefined
          ? { cancelAtPeriodEnd: input.cancelAtPeriodEnd }
          : {}),
        ...(input.metadata !== undefined ? { metadata: asJson(input.metadata) } : {}),
      },
      include: { plan: true },
    });
  }

  async cancelSubscription(organizationId: string, id: string, atPeriodEnd: boolean) {
    await this.getSubscription(organizationId, id);
    return this.prisma.subscription.update({
      where: { id },
      data: atPeriodEnd
        ? { cancelAtPeriodEnd: true }
        : { status: 'CANCELED', canceledAt: new Date(), cancelAtPeriodEnd: false },
      include: { plan: true },
    });
  }

  // -------------------------------------------------------------------------
  // Invoices
  // -------------------------------------------------------------------------
  async listInvoices(organizationId: string, query: z.infer<typeof invoiceListSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where: Prisma.InvoiceWhereInput = {
      organizationId,
      ...(query.status ? { status: query.status } : {}),
      ...(query.subscriptionId ? { subscriptionId: query.subscriptionId } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.invoice.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: query.sortOrder },
      }),
      this.prisma.invoice.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  private async nextInvoiceNumber(organizationId: string): Promise<string> {
    const year = new Date().getFullYear();
    const count = await this.prisma.invoice.count({ where: { organizationId } });
    const seq = String(count + 1).padStart(4, '0');
    return `INV-${year}-${seq}`;
  }

  async createInvoice(organizationId: string, input: z.infer<typeof createInvoiceSchema>) {
    const { subtotalCents, taxCents, totalCents } = computeInvoiceTotals(
      input.lineItems,
      input.taxRate,
    );
    let number = await this.nextInvoiceNumber(organizationId);
    // Guard against rare collisions on the unique number.
    if (await this.prisma.invoice.findUnique({ where: { number } })) {
      number = `${number}-${Date.now().toString(36)}`;
    }
    return this.prisma.invoice.create({
      data: {
        organizationId,
        subscriptionId: input.subscriptionId,
        number,
        status: 'OPEN',
        currency: input.currency,
        subtotalCents,
        taxCents,
        totalCents,
        dueAt: input.dueAt ? new Date(input.dueAt) : undefined,
        issuedAt: new Date(),
        notes: input.notes,
        metadata: asJson(input.metadata) ?? {},
        lineItems: {
          create: input.lineItems.map((li) => ({
            description: li.description,
            quantity: li.quantity,
            unitCents: li.unitCents,
            amountCents: li.quantity * li.unitCents,
          })),
        },
      },
      include: { lineItems: true },
    });
  }

  async getInvoice(organizationId: string, id: string) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id, organizationId },
      include: { lineItems: true, payments: true },
    });
    if (!invoice) throw AppError.notFound('Invoice not found');
    return invoice;
  }

  async payInvoice(
    organizationId: string,
    id: string,
    input: z.infer<typeof payInvoiceSchema>,
  ) {
    const invoice = await this.getInvoice(organizationId, id);
    if (invoice.status === 'PAID') {
      throw AppError.conflict('Invoice already paid', 'INVOICE_ALREADY_PAID');
    }
    if (invoice.status === 'VOID') {
      throw AppError.badRequest('Cannot pay a voided invoice', 'INVOICE_VOID');
    }
    const [, updated] = await this.prisma.$transaction([
      this.prisma.payment.create({
        data: {
          organizationId,
          invoiceId: invoice.id,
          amountCents: invoice.totalCents,
          currency: invoice.currency,
          status: 'SUCCEEDED',
          method: input.method,
          externalRef: input.externalRef,
          processedAt: new Date(),
        },
      }),
      this.prisma.invoice.update({
        where: { id: invoice.id },
        data: {
          status: 'PAID',
          amountPaidCents: invoice.totalCents,
          paidAt: new Date(),
        },
        include: { lineItems: true, payments: true },
      }),
    ]);
    return updated;
  }

  async voidInvoice(organizationId: string, id: string) {
    const invoice = await this.getInvoice(organizationId, id);
    if (invoice.status === 'PAID') {
      throw AppError.conflict('Cannot void a paid invoice', 'INVOICE_PAID');
    }
    return this.prisma.invoice.update({
      where: { id: invoice.id },
      data: { status: 'VOID' },
    });
  }

  // -------------------------------------------------------------------------
  // Payments
  // -------------------------------------------------------------------------
  async listPayments(organizationId: string, query: z.infer<typeof paymentListSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where: Prisma.PaymentWhereInput = {
      organizationId,
      ...(query.status ? { status: query.status } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.payment.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: query.sortOrder },
      }),
      this.prisma.payment.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createPayment(organizationId: string, input: z.infer<typeof createPaymentSchema>) {
    return this.prisma.payment.create({
      data: {
        organizationId,
        invoiceId: input.invoiceId,
        amountCents: input.amountCents,
        currency: input.currency,
        status: 'SUCCEEDED',
        method: input.method,
        externalRef: input.externalRef,
        processedAt: new Date(),
        metadata: asJson(input.metadata) ?? {},
      },
    });
  }

  // -------------------------------------------------------------------------
  // Usage
  // -------------------------------------------------------------------------
  async listUsage(organizationId: string, query: z.infer<typeof usageListSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where: Prisma.UsageRecordWhereInput = {
      organizationId,
      ...(query.metric ? { metric: query.metric } : {}),
      ...(query.subscriptionId ? { subscriptionId: query.subscriptionId } : {}),
    };
    const [data, total] = await Promise.all([
      this.prisma.usageRecord.findMany({
        where,
        skip,
        take,
        orderBy: { recordedAt: query.sortOrder },
      }),
      this.prisma.usageRecord.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async recordUsage(organizationId: string, input: z.infer<typeof createUsageSchema>) {
    return this.prisma.usageRecord.create({
      data: {
        organizationId,
        subscriptionId: input.subscriptionId,
        metric: input.metric,
        quantity: input.quantity,
        recordedAt: input.recordedAt ? new Date(input.recordedAt) : new Date(),
        metadata: asJson(input.metadata) ?? {},
      },
    });
  }

  // -------------------------------------------------------------------------
  // Summary
  // -------------------------------------------------------------------------
  async summary(organizationId: string) {
    const [activeSub, outstanding, paidAgg, subs] = await Promise.all([
      this.prisma.subscription.findFirst({
        where: { organizationId, status: { in: ['ACTIVE', 'TRIALING'] } },
        include: { plan: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.invoice.aggregate({
        where: { organizationId, status: { in: ['OPEN', 'UNCOLLECTIBLE'] } },
        _sum: { totalCents: true },
        _count: true,
      }),
      this.prisma.payment.aggregate({
        where: { organizationId, status: 'SUCCEEDED' },
        _sum: { amountCents: true },
      }),
      this.prisma.subscription.findMany({
        where: { organizationId, status: { in: ['ACTIVE', 'TRIALING'] } },
        include: { plan: true },
      }),
    ]);

    const mrrCents = subs.reduce(
      (sum, s) =>
        sum + monthlyRecurringCents(s.plan.amountCents, s.plan.interval, s.quantity),
      0,
    );

    return {
      mrrCents,
      arrCents: mrrCents * 12,
      activeSubscription: activeSub,
      outstandingInvoiceCount: outstanding._count,
      outstandingCents: outstanding._sum.totalCents ?? 0,
      lifetimePaidCents: paidAgg._sum.amountCents ?? 0,
    };
  }
}
