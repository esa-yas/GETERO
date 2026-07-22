import type { PrismaClient, Prisma } from '@getero/database';
import { AppError } from '../../utils/errors.js';
import { buildOffsetPage, offsetArgs } from '../../utils/pagination.js';
import type { z } from 'zod';
import type { createDashboardSchema, listSchema, metricsQuerySchema, updateDashboardSchema } from './schemas.js';
import {
  buildAnalyticsOverview,
  mapDashboard,
  mapDashboardListItem,
  mapMetricSnapshot,
  type AnalyticsOverviewDto,
  type LiveCountsDto,
} from './mappers.js';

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
    return buildOffsetPage(
      data.map((row) => mapDashboardListItem(row)),
      total,
      page,
      limit,
    );
  }

  async createDashboard(organizationId: string, userId: string, input: z.infer<typeof createDashboardSchema>) {
    return mapDashboard(
      await this.prisma.dashboard.create({
        data: {
          organizationId,
          userId,
          name: input.name,
          description: input.description,
          layout: (input.layout ?? {}) as Prisma.InputJsonValue,
          isDefault: input.isDefault ?? false,
        },
        include: { widgets: true },
      }),
    );
  }

  async getDashboard(organizationId: string, id: string) {
    const row = await this.prisma.dashboard.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: { widgets: true },
    });
    if (!row) throw AppError.notFound('Dashboard not found');
    return mapDashboard(row);
  }

  async updateDashboard(
    organizationId: string,
    id: string,
    input: z.infer<typeof updateDashboardSchema>,
  ) {
    await this.getDashboard(organizationId, id);
    return mapDashboard(
      await this.prisma.dashboard.update({
        where: { id },
        data: {
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.description !== undefined ? { description: input.description } : {}),
          ...(input.layout !== undefined
            ? { layout: input.layout as Prisma.InputJsonValue }
            : {}),
          ...(input.isDefault !== undefined ? { isDefault: input.isDefault } : {}),
        },
        include: { widgets: true },
      }),
    );
  }

  async deleteDashboard(organizationId: string, id: string) {
    await this.getDashboard(organizationId, id);
    await this.prisma.dashboard.update({ where: { id }, data: { deletedAt: new Date() } });
    return { success: true };
  }

  async overview(organizationId: string, query: z.infer<typeof metricsQuerySchema>): Promise<AnalyticsOverviewDto> {
    const { live, snapshots } = await this.fetchMetricData(organizationId, query);
    return buildAnalyticsOverview({ live, snapshots });
  }

  async metrics(organizationId: string, query: z.infer<typeof metricsQuerySchema>) {
    const { live, snapshots } = await this.fetchMetricData(organizationId, query);
    return {
      live,
      snapshots: snapshots.map(mapMetricSnapshot),
    };
  }

  private async fetchMetricData(organizationId: string, query: z.infer<typeof metricsQuerySchema>) {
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

    const live: LiveCountsDto = { customers, leads, dealsWon, employees, projects, courses };
    return { live, snapshots };
  }
}
