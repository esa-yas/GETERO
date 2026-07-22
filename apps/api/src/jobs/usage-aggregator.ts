import type { PrismaClient } from '@getero/database';

export interface UsageAggregateRow {
  organizationId: string;
  metric: string;
  quantity: number;
  recordCount: number;
}

export interface UsageAggregatorOptions {
  from?: Date;
  to?: Date;
  metrics?: string[];
}

export interface UsageAggregatorResult {
  windowStart: string;
  windowEnd: string;
  rows: UsageAggregateRow[];
  totalQuantity: number;
}

function defaultWindow(): { from: Date; to: Date } {
  const to = new Date();
  const from = new Date(to.getTime() - 24 * 60 * 60 * 1000);
  return { from, to };
}

/**
 * Aggregate raw usage records into per-organization, per-metric totals.
 * Stub implementation suitable for a scheduled billing/ops worker.
 */
export async function runUsageAggregator(
  prisma: PrismaClient,
  options: UsageAggregatorOptions = {},
): Promise<UsageAggregatorResult> {
  const { from, to } = options.from && options.to
    ? { from: options.from, to: options.to }
    : defaultWindow();

  const grouped = await prisma.usageRecord.groupBy({
    by: ['organizationId', 'metric'],
    where: {
      recordedAt: { gte: from, lte: to },
      ...(options.metrics?.length ? { metric: { in: options.metrics } } : {}),
    },
    _sum: { quantity: true },
    _count: { _all: true },
  });

  const rows: UsageAggregateRow[] = grouped.map((row) => ({
    organizationId: row.organizationId,
    metric: row.metric,
    quantity: row._sum.quantity ?? 0,
    recordCount: row._count._all,
  }));

  rows.sort((a, b) => b.quantity - a.quantity);

  return {
    windowStart: from.toISOString(),
    windowEnd: to.toISOString(),
    rows,
    totalQuantity: rows.reduce((sum, row) => sum + row.quantity, 0),
  };
}
