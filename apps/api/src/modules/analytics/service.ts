import type { PrismaClient, Prisma } from '@getero/database';
import { AppError } from '../../utils/errors.js';
import { buildOffsetPage, offsetArgs } from '../../utils/pagination.js';
import type { z } from 'zod';
import type { createDashboardSchema, listSchema, metricsQuerySchema } from './schemas.js';

export class AnalyticsService {
  constructor(private readonly prisma: PrismaClient) {}

  async listDashboards(organizationId: string, query: z.infer<typeof listSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where = { organizationId, deletedAt: null as Date | null };
    const [data, total] = await Promise.all([
      this.prisma.dashboard.findMany({
        where, skip, take, orderBy: { createdAt: 'desc' },
        include: { widgets: true },
      }),
      this.prisma.dashboard.count({ where }),
    ]);
    return buildOffsetPage(data, total, page, limit);
  }

  async createDashboard(organizationId: string, userId: string, input: z.infer<typeof createDashboardSchema>) {
    return this.prisma.dashboard.create({
      data: {
        organizationId,
        userId,
        name: input.name,
        description: input.description,
        layout: (input.layout ?? {}) as Prisma.InputJsonValue,
        isDefault: input.isDefault ?? false,
      },
    });
  }

  async getDashboard(organizationId: string, id: string) {
    const row = await this.prisma.dashboard.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: { widgets: true },
    });
    if (!row) throw AppError.notFound('Dashboard not found');
    return row;
  }

  async metrics(organizationId: string, query: z.infer<typeof metricsQuerySchema>) {
    const keys = query.keys?.split(',').map((k) => k.trim()).filter(Boolean);
    const where: Prisma.MetricSnapshotWhereInput = {
      organizationId,
      ...(keys?.length ? { metricKey: { in: keys } } : {}),
      ...(query.from || query.to
        ? {
            capturedAt: {
              ...(query.from ? { gte: new Date(query.from) } : {}),
              ...(query.to ? { lte: new Date(query.to) } : {}),
            },
          }
        : {}),
    };

    const snapshots = await this.prisma.metricSnapshot.findMany({
      where,
      orderBy: { capturedAt: 'desc' },
      take: 500,
    });

    // Live aggregates for executive KPIs
    const [customers, leads, dealsWon, employees, projects, courses] = await Promise.all([
      this.prisma.customer.count({ where: { organizationId, deletedAt: null } }),
      this.prisma.lead.count({ where: { organizationId, deletedAt: null } }),
      this.prisma.deal.count({ where: { organizationId, status: 'WON', deletedAt: null } }),
      this.prisma.employee.count({ where: { organizationId, deletedAt: null } }),
      this.prisma.project.count({ where: { organizationId, deletedAt: null } }),
      this.prisma.course.count({ where: { organizationId, deletedAt: null } }),
    ]);

    return {
      live: { customers, leads, dealsWon, employees, projects, courses },
      snapshots,
    };
  }
}
