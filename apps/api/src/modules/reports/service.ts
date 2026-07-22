import type { Prisma, PrismaClient } from '@getero/database';
import type { z } from 'zod';
import { AppError } from '../../utils/errors.js';
import { buildOffsetPage, offsetArgs } from '../../utils/pagination.js';
import type {
  createReportSchema,
  duplicateReportSchema,
  exportReportSchema,
  reportListSchema,
  runReportSchema,
  shareReportSchema,
  updateReportSchema,
  ReportQuery,
} from './schemas.js';

function asJson(value: unknown): Prisma.InputJsonValue {
  return (value ?? {}) as Prisma.InputJsonValue;
}

export interface ReportDto {
  id: string;
  organizationId: string;
  userId: string | null;
  name: string;
  description: string | null;
  query: ReportQuery;
  visualization: Record<string, unknown>;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ReportRunResult {
  columns: string[];
  rows: Record<string, unknown>[];
  meta: {
    totalRows: number;
    truncated: boolean;
    executedAt: string;
    source: string;
  };
}

function mapReport(row: {
  id: string;
  organizationId: string;
  userId: string | null;
  name: string;
  description: string | null;
  query: unknown;
  visualization: unknown;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}): ReportDto {
  return {
    id: row.id,
    organizationId: row.organizationId,
    userId: row.userId,
    name: row.name,
    description: row.description,
    query: row.query as ReportQuery,
    visualization: (row.visualization ?? {}) as Record<string, unknown>,
    isPublic: row.isPublic,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

/** Resolve date presets into concrete ISO bounds. */
export function resolveDateRange(
  preset: string | undefined,
  from?: string,
  to?: string,
): { from?: Date; to?: Date } {
  const now = new Date();
  const startOfDay = (d: Date) =>
    new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const endOfDay = (d: Date) =>
    new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59, 999));

  switch (preset) {
    case 'today':
      return { from: startOfDay(now), to: endOfDay(now) };
    case 'yesterday': {
      const y = new Date(now);
      y.setUTCDate(y.getUTCDate() - 1);
      return { from: startOfDay(y), to: endOfDay(y) };
    }
    case 'last7d': {
      const s = new Date(now);
      s.setUTCDate(s.getUTCDate() - 7);
      return { from: startOfDay(s), to: endOfDay(now) };
    }
    case 'last30d': {
      const s = new Date(now);
      s.setUTCDate(s.getUTCDate() - 30);
      return { from: startOfDay(s), to: endOfDay(now) };
    }
    case 'mtd':
      return {
        from: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)),
        to: endOfDay(now),
      };
    case 'qtd': {
      const q = Math.floor(now.getUTCMonth() / 3) * 3;
      return {
        from: new Date(Date.UTC(now.getUTCFullYear(), q, 1)),
        to: endOfDay(now),
      };
    }
    case 'ytd':
      return {
        from: new Date(Date.UTC(now.getUTCFullYear(), 0, 1)),
        to: endOfDay(now),
      };
    default:
      return {
        ...(from ? { from: new Date(from) } : {}),
        ...(to ? { to: new Date(to) } : {}),
      };
  }
}

/** Build Prisma where clause fragments from report filters (subset of sources). */
function buildWhereForSource(
  organizationId: string,
  query: ReportQuery,
): Record<string, unknown> {
  const base: Record<string, unknown> = { organizationId, deletedAt: null };
  const range = query.dateRange
    ? resolveDateRange(query.dateRange.preset, query.dateRange.from, query.dateRange.to)
    : {};

  if (query.dateRange?.field && (range.from || range.to)) {
    base[query.dateRange.field] = {
      ...(range.from ? { gte: range.from } : {}),
      ...(range.to ? { lte: range.to } : {}),
    };
  }

  for (const filter of query.filters) {
    switch (filter.operator) {
      case 'eq':
        base[filter.field] = filter.value;
        break;
      case 'neq':
        base[filter.field] = { not: filter.value };
        break;
      case 'gt':
        base[filter.field] = { gt: filter.value };
        break;
      case 'gte':
        base[filter.field] = { gte: filter.value };
        break;
      case 'lt':
        base[filter.field] = { lt: filter.value };
        break;
      case 'lte':
        base[filter.field] = { lte: filter.value };
        break;
      case 'in':
        base[filter.field] = { in: filter.values ?? [] };
        break;
      case 'nin':
        base[filter.field] = { notIn: filter.values ?? [] };
        break;
      case 'contains':
        base[filter.field] = { contains: String(filter.value ?? ''), mode: 'insensitive' };
        break;
      case 'startsWith':
        base[filter.field] = { startsWith: String(filter.value ?? ''), mode: 'insensitive' };
        break;
      case 'endsWith':
        base[filter.field] = { endsWith: String(filter.value ?? ''), mode: 'insensitive' };
        break;
      case 'isNull':
        base[filter.field] = null;
        break;
      case 'isNotNull':
        base[filter.field] = { not: null };
        break;
      default:
        break;
    }
  }

  return base;
}

async function executeReportQuery(
  prisma: PrismaClient,
  organizationId: string,
  query: ReportQuery,
  limit: number,
): Promise<ReportRunResult> {
  const where = buildWhereForSource(organizationId, query);
  const take = Math.min(limit, query.limit ?? limit);
  const columns = query.fields;
  let rows: Record<string, unknown>[] = [];

  switch (query.source) {
    case 'crm.customers': {
      const data = await prisma.customer.findMany({
        where: where as Prisma.CustomerWhereInput,
        take,
        orderBy: query.orderBy.length
          ? query.orderBy.map((o) => ({ [o.field]: o.direction }))
          : { createdAt: 'desc' },
        select: Object.fromEntries(columns.map((f) => [f, true])),
      });
      rows = data as Record<string, unknown>[];
      break;
    }
    case 'crm.deals': {
      const data = await prisma.deal.findMany({
        where: where as Prisma.DealWhereInput,
        take,
        orderBy: query.orderBy.length
          ? query.orderBy.map((o) => ({ [o.field]: o.direction }))
          : { createdAt: 'desc' },
        select: Object.fromEntries(columns.map((f) => [f, true])),
      });
      rows = data as Record<string, unknown>[];
      break;
    }
    case 'crm.leads': {
      const data = await prisma.lead.findMany({
        where: where as Prisma.LeadWhereInput,
        take,
        orderBy: query.orderBy.length
          ? query.orderBy.map((o) => ({ [o.field]: o.direction }))
          : { createdAt: 'desc' },
        select: Object.fromEntries(columns.map((f) => [f, true])),
      });
      rows = data as Record<string, unknown>[];
      break;
    }
    case 'projects.projects': {
      const data = await prisma.project.findMany({
        where: where as Prisma.ProjectWhereInput,
        take,
        orderBy: query.orderBy.length
          ? query.orderBy.map((o) => ({ [o.field]: o.direction }))
          : { createdAt: 'desc' },
        select: Object.fromEntries(columns.map((f) => [f, true])),
      });
      rows = data as Record<string, unknown>[];
      break;
    }
    case 'projects.tasks': {
      const data = await prisma.task.findMany({
        where: where as Prisma.TaskWhereInput,
        take,
        orderBy: query.orderBy.length
          ? query.orderBy.map((o) => ({ [o.field]: o.direction }))
          : { createdAt: 'desc' },
        select: Object.fromEntries(columns.map((f) => [f, true])),
      });
      rows = data as Record<string, unknown>[];
      break;
    }
    case 'hrm.employees': {
      const data = await prisma.employee.findMany({
        where: where as Prisma.EmployeeWhereInput,
        take,
        orderBy: query.orderBy.length
          ? query.orderBy.map((o) => ({ [o.field]: o.direction }))
          : { createdAt: 'desc' },
        select: Object.fromEntries(columns.map((f) => [f, true])),
      });
      rows = data as Record<string, unknown>[];
      break;
    }
    case 'audit.logs': {
      const data = await prisma.auditLog.findMany({
        where: where as Prisma.AuditLogWhereInput,
        take,
        orderBy: query.orderBy.length
          ? query.orderBy.map((o) => ({ [o.field]: o.direction }))
          : { createdAt: 'desc' },
        select: Object.fromEntries(columns.map((f) => [f, true])),
      });
      rows = data as Record<string, unknown>[];
      break;
    }
    case 'analytics.metrics': {
      const data = await prisma.metricSnapshot.findMany({
        where: where as Prisma.MetricSnapshotWhereInput,
        take,
        orderBy: query.orderBy.length
          ? query.orderBy.map((o) => ({ [o.field]: o.direction }))
          : { capturedAt: 'desc' },
        select: Object.fromEntries(columns.map((f) => [f, true])),
      });
      rows = data.map((r) => ({
        ...r,
        value: r.value != null ? Number(r.value) : null,
      })) as Record<string, unknown>[];
      break;
    }
    default:
      throw AppError.badRequest(`Unsupported report source: ${query.source}`, 'UNSUPPORTED_SOURCE');
  }

  const serialized = rows.map((row) => {
    const out: Record<string, unknown> = {};
    for (const col of columns) {
      const val = row[col];
      if (val instanceof Date) out[col] = val.toISOString();
      else if (typeof val === 'bigint') out[col] = val.toString();
      else out[col] = val;
    }
    return out;
  });

  return {
    columns,
    rows: serialized,
    meta: {
      totalRows: serialized.length,
      truncated: serialized.length >= take,
      executedAt: new Date().toISOString(),
      source: query.source,
    },
  };
}

function rowsToCsv(columns: string[], rows: Record<string, unknown>[]): string {
  const escape = (v: unknown) => {
    if (v == null) return '';
    const s = String(v);
    if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const header = columns.map(escape).join(',');
  const body = rows.map((r) => columns.map((c) => escape(r[c])).join(',')).join('\n');
  return `${header}\n${body}`;
}

export class ReportsService {
  constructor(private readonly prisma: PrismaClient) {}

  async list(organizationId: string, userId: string, query: z.infer<typeof reportListSchema>) {
    const { skip, take, page, limit } = offsetArgs(query);
    const where: Prisma.SavedReportWhereInput = {
      organizationId,
      deletedAt: null,
      OR: [{ userId }, { isPublic: true }],
      ...(query.isPublic !== undefined ? { isPublic: query.isPublic } : {}),
      ...(query.userId ? { userId: query.userId } : {}),
      ...(query.search
        ? {
            name: { contains: query.search, mode: 'insensitive' },
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      this.prisma.savedReport.findMany({
        where,
        skip,
        take,
        orderBy: { [query.sortBy ?? 'createdAt']: query.sortOrder },
      }),
      this.prisma.savedReport.count({ where }),
    ]);

    return buildOffsetPage(data.map(mapReport), total, page, limit);
  }

  async create(
    organizationId: string,
    userId: string,
    input: z.infer<typeof createReportSchema>,
  ) {
    const row = await this.prisma.savedReport.create({
      data: {
        organizationId,
        userId,
        name: input.name,
        description: input.description,
        query: asJson(input.query),
        visualization: asJson(input.visualization),
        isPublic: input.isPublic,
      },
    });
    return mapReport(row);
  }

  async get(organizationId: string, userId: string, id: string) {
    const row = await this.prisma.savedReport.findFirst({
      where: {
        id,
        organizationId,
        deletedAt: null,
        OR: [{ userId }, { isPublic: true }],
      },
    });
    if (!row) throw AppError.notFound('Report not found');
    return mapReport(row);
  }

  async update(
    organizationId: string,
    userId: string,
    id: string,
    input: z.infer<typeof updateReportSchema>,
  ) {
    const current = await this.prisma.savedReport.findFirst({
      where: { id, organizationId, userId, deletedAt: null },
    });
    if (!current) throw AppError.notFound('Report not found');

    const row = await this.prisma.savedReport.update({
      where: { id },
      data: {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        ...(input.query !== undefined ? { query: asJson(input.query) } : {}),
        ...(input.visualization !== undefined
          ? { visualization: asJson(input.visualization) }
          : {}),
        ...(input.isPublic !== undefined ? { isPublic: input.isPublic } : {}),
      },
    });
    return mapReport(row);
  }

  async delete(organizationId: string, userId: string, id: string) {
    const current = await this.prisma.savedReport.findFirst({
      where: { id, organizationId, userId, deletedAt: null },
    });
    if (!current) throw AppError.notFound('Report not found');
    await this.prisma.savedReport.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return { success: true };
  }

  async duplicate(
    organizationId: string,
    userId: string,
    id: string,
    input: z.infer<typeof duplicateReportSchema>,
  ) {
    const source = await this.get(organizationId, userId, id);
    return this.create(organizationId, userId, {
      name: input.name ?? `${source.name} (copy)`,
      description: source.description ?? undefined,
      query: source.query,
      visualization: source.visualization as z.infer<
        typeof import('./schemas.js').reportVisualizationSchema
      >,
      isPublic: input.isPublic ?? false,
      tags: [],
    });
  }

  async share(
    organizationId: string,
    userId: string,
    id: string,
    input: z.infer<typeof shareReportSchema>,
  ) {
    return this.update(organizationId, userId, id, { isPublic: input.isPublic });
  }

  async run(
    organizationId: string,
    userId: string,
    id: string,
    input: z.infer<typeof runReportSchema>,
  ) {
    const report = await this.get(organizationId, userId, id);
    const query = input.query ?? report.query;
    const result = await executeReportQuery(this.prisma, organizationId, query, input.limit);

    if (input.format === 'csv') {
      return {
        format: 'csv' as const,
        content: rowsToCsv(result.columns, result.rows),
        meta: result.meta,
      };
    }
    return result;
  }

  async runAdHoc(
    organizationId: string,
    query: ReportQuery,
    limit: number,
  ): Promise<ReportRunResult> {
    return executeReportQuery(this.prisma, organizationId, query, limit);
  }

  async exportToFileAsset(
    organizationId: string,
    userId: string,
    id: string,
    input: z.infer<typeof exportReportSchema>,
  ) {
    const report = await this.get(organizationId, userId, id);
    const result = await executeReportQuery(this.prisma, organizationId, report.query, 10_000);
    const fileName = input.fileName ?? `${report.name.replace(/\s+/g, '_').toLowerCase()}.csv`;
    const content =
      input.format === 'json'
        ? JSON.stringify({ columns: result.columns, rows: result.rows }, null, 2)
        : rowsToCsv(result.columns, result.rows);

    const storageKey = `reports/${organizationId}/${id}/${Date.now()}_${fileName}`;
    const asset = await this.prisma.fileAsset.create({
      data: {
        organizationId,
        uploaderId: userId,
        name: fileName,
        mimeType: input.format === 'json' ? 'application/json' : 'text/csv',
        sizeBytes: BigInt(Buffer.byteLength(content, 'utf8')),
        storageKey,
        metadata: {
          reportId: id,
          rowCount: result.rows.length,
          exportedAt: new Date().toISOString(),
        },
      },
    });

    return {
      fileAssetId: asset.id,
      storageKey: asset.storageKey,
      name: asset.name,
      sizeBytes: asset.sizeBytes.toString(),
      rowCount: result.rows.length,
    };
  }
}
