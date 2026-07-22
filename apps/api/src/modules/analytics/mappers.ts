import type { Dashboard, MetricSnapshot, Prisma } from '@getero/database';

// ---------------------------------------------------------------------------
// Response DTOs
// ---------------------------------------------------------------------------

export interface MetricSnapshotDto {
  id: string;
  metricKey: string;
  value: number;
  dimensions: Record<string, unknown>;
  capturedAt: string;
}

export interface LiveCountsDto {
  customers: number;
  leads: number;
  dealsWon: number;
  employees: number;
  projects: number;
  courses: number;
}

export interface AnalyticsOverviewDto {
  live: LiveCountsDto;
  snapshots: MetricSnapshotDto[];
  snapshotCount: number;
  generatedAt: string;
}

export interface DashboardWidgetDto {
  id: string;
  type: string;
  title: string;
  config: Record<string, unknown>;
}

export interface DashboardDto {
  id: string;
  organizationId: string;
  userId: string | null;
  name: string;
  description: string | null;
  layout: Record<string, unknown>;
  isDefault: boolean;
  widgetCount: number;
  widgets?: DashboardWidgetDto[];
  createdAt: string;
  updatedAt: string;
}

export interface DashboardListItemDto {
  id: string;
  name: string;
  description: string | null;
  isDefault: boolean;
  widgetCount: number;
  updatedAt: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function asRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

function decimalToNumber(value: Prisma.Decimal | number | string): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return Number(value);
  return value.toNumber();
}

type DashboardWithWidgets = Dashboard & {
  widgets?: Array<{
    id: string;
    type: string;
    title: string;
    config: unknown;
  }>;
};

// ---------------------------------------------------------------------------
// Mappers
// ---------------------------------------------------------------------------

export function mapMetricSnapshot(row: MetricSnapshot): MetricSnapshotDto {
  return {
    id: row.id,
    metricKey: row.metricKey,
    value: decimalToNumber(row.value),
    dimensions: asRecord(row.dimensions),
    capturedAt: row.capturedAt.toISOString(),
  };
}

export function mapLiveCounts(counts: LiveCountsDto): LiveCountsDto {
  return { ...counts };
}

export function buildAnalyticsOverview(input: {
  live: LiveCountsDto;
  snapshots: MetricSnapshot[];
  generatedAt?: Date;
}): AnalyticsOverviewDto {
  const mapped = input.snapshots.map(mapMetricSnapshot);
  return {
    live: mapLiveCounts(input.live),
    snapshots: mapped,
    snapshotCount: mapped.length,
    generatedAt: (input.generatedAt ?? new Date()).toISOString(),
  };
}

export function mapDashboardWidget(widget: {
  id: string;
  type: string;
  title: string;
  config: unknown;
}): DashboardWidgetDto {
  return {
    id: widget.id,
    type: widget.type,
    title: widget.title,
    config: asRecord(widget.config),
  };
}

export function mapDashboard(row: DashboardWithWidgets): DashboardDto {
  return {
    id: row.id,
    organizationId: row.organizationId,
    userId: row.userId,
    name: row.name,
    description: row.description,
    layout: asRecord(row.layout),
    isDefault: row.isDefault,
    widgetCount: row.widgets?.length ?? 0,
    ...(row.widgets ? { widgets: row.widgets.map(mapDashboardWidget) } : {}),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function mapDashboardListItem(row: DashboardWithWidgets): DashboardListItemDto {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    isDefault: row.isDefault,
    widgetCount: row.widgets?.length ?? 0,
    updatedAt: row.updatedAt.toISOString(),
  };
}
