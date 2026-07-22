import { z } from "zod";

export const metricKeySchema = z.enum([
  "mrr",
  "arr",
  "churn_rate",
  "nps",
  "active_users",
  "pipeline_value",
  "win_rate",
  "avg_deal_size",
  "task_velocity",
  "course_completion",
  "support_tickets",
  "api_requests",
  "storage_bytes",
  "employee_headcount",
  "leave_utilization",
]);

export const metricSnapshotSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  metricKey: metricKeySchema,
  value: z.number(),
  dimensions: z.record(z.unknown()).default({}),
  capturedAt: z.string().datetime(),
  createdAt: z.string().datetime().optional(),
});

export type MetricSnapshot = z.infer<typeof metricSnapshotSchema>;

export const dashboardWidgetTypeSchema = z.enum([
  "kpi",
  "line_chart",
  "bar_chart",
  "pie_chart",
  "table",
  "funnel",
  "heatmap",
  "goal_tracker",
]);

export const dashboardWidgetSchema = z.object({
  id: z.string().min(1),
  dashboardId: z.string().min(1),
  title: z.string().min(1).max(200),
  type: dashboardWidgetTypeSchema,
  config: z.record(z.unknown()).default({}),
  position: z.object({
    x: z.number().int().nonnegative(),
    y: z.number().int().nonnegative(),
    w: z.number().int().positive(),
    h: z.number().int().positive(),
  }),
});

export type DashboardWidget = z.infer<typeof dashboardWidgetSchema>;

export const dashboardSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  userId: z.string().nullable().optional(),
  name: z.string().min(1).max(200),
  description: z.string().max(2000).nullable().optional(),
  layout: z.record(z.unknown()).default({}),
  isDefault: z.boolean().default(false),
  widgets: z.array(dashboardWidgetSchema).default([]),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
});

export type Dashboard = z.infer<typeof dashboardSchema>;

export const createDashboardInputSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  layout: z.record(z.unknown()).optional(),
  isDefault: z.boolean().optional(),
  widgets: z.array(
    z.object({
      title: z.string().min(1).max(200),
      type: dashboardWidgetTypeSchema,
      config: z.record(z.unknown()).optional(),
      position: dashboardWidgetSchema.shape.position,
    }),
  ).optional(),
});

export const analyticsOverviewSchema = z.object({
  period: z.object({
    from: z.string().datetime(),
    to: z.string().datetime(),
    label: z.string(),
  }),
  kpis: z.array(
    z.object({
      key: metricKeySchema,
      label: z.string(),
      value: z.number(),
      previousValue: z.number().nullable(),
      deltaPct: z.number().nullable(),
      trend: z.enum(["up", "down", "flat"]).nullable(),
      format: z.enum(["number", "currency", "percent"]).default("number"),
    }),
  ),
  charts: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      type: z.enum(["line", "bar", "area"]),
      series: z.array(
        z.object({
          name: z.string(),
          points: z.array(z.object({ x: z.string(), y: z.number() })),
        }),
      ),
    }),
  ).default([]),
});

export type AnalyticsOverview = z.infer<typeof analyticsOverviewSchema>;

export const savedReportSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  name: z.string().min(1).max(200),
  description: z.string().nullable().optional(),
  query: z.record(z.unknown()),
  visualization: z.record(z.unknown()).default({}),
  isPublic: z.boolean().default(false),
});

export type SavedReport = z.infer<typeof savedReportSchema>;

export const metricsQuerySchema = z.object({
  keys: z.array(metricKeySchema).min(1),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  granularity: z.enum(["hour", "day", "week", "month"]).default("day"),
  dimensions: z.record(z.string()).optional(),
});

export type MetricsQuery = z.infer<typeof metricsQuerySchema>;

export const cohortAnalysisSchema = z.object({
  cohortField: z.string(),
  metricKey: metricKeySchema,
  periods: z.number().int().min(1).max(24).default(12),
  startDate: z.string().datetime(),
});

export type CohortAnalysis = z.infer<typeof cohortAnalysisSchema>;
