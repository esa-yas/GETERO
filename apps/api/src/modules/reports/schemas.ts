import { z } from 'zod';
import { offsetPaginationSchema } from '../../utils/pagination.js';

export const reportVisualizationSchema = z.object({
  type: z.enum(['table', 'bar', 'line', 'pie', 'area', 'scatter', 'kpi', 'funnel']),
  xField: z.string().optional(),
  yField: z.string().optional(),
  groupBy: z.string().optional(),
  colors: z.array(z.string()).optional(),
  showLegend: z.boolean().default(true),
  showGrid: z.boolean().default(true),
  stacked: z.boolean().default(false),
  format: z
    .object({
      currency: z.string().optional(),
      decimals: z.number().int().min(0).max(6).optional(),
      prefix: z.string().optional(),
      suffix: z.string().optional(),
    })
    .optional(),
});

export const reportFilterSchema = z.object({
  field: z.string().min(1),
  operator: z.enum([
    'eq',
    'neq',
    'gt',
    'gte',
    'lt',
    'lte',
    'in',
    'nin',
    'contains',
    'startsWith',
    'endsWith',
    'between',
    'isNull',
    'isNotNull',
  ]),
  value: z.unknown().optional(),
  values: z.array(z.unknown()).optional(),
});

export const reportQuerySchema = z.object({
  source: z.enum([
    'crm.customers',
    'crm.deals',
    'crm.leads',
    'hrm.employees',
    'hrm.leave',
    'projects.tasks',
    'projects.projects',
    'education.enrollments',
    'billing.invoices',
    'analytics.metrics',
    'audit.logs',
  ]),
  fields: z.array(z.string()).min(1),
  filters: z.array(reportFilterSchema).default([]),
  groupBy: z.array(z.string()).default([]),
  orderBy: z
    .array(
      z.object({
        field: z.string(),
        direction: z.enum(['asc', 'desc']).default('asc'),
      }),
    )
    .default([]),
  limit: z.number().int().min(1).max(10_000).optional(),
  dateRange: z
    .object({
      field: z.string(),
      from: z.string().datetime().optional(),
      to: z.string().datetime().optional(),
      preset: z
        .enum(['today', 'yesterday', 'last7d', 'last30d', 'mtd', 'qtd', 'ytd', 'custom'])
        .optional(),
    })
    .optional(),
});

export const createReportSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  query: reportQuerySchema,
  visualization: reportVisualizationSchema.default({ type: 'table' }),
  isPublic: z.boolean().default(false),
  schedule: z
    .object({
      enabled: z.boolean(),
      cron: z.string().optional(),
      timezone: z.string().default('UTC'),
      recipients: z.array(z.string().email()).default([]),
    })
    .optional(),
  tags: z.array(z.string().max(50)).max(20).default([]),
});

export const updateReportSchema = createReportSchema.partial();

export const reportListSchema = offsetPaginationSchema.extend({
  search: z.string().max(200).optional(),
  isPublic: z.coerce.boolean().optional(),
  source: reportQuerySchema.shape.source.optional(),
  tag: z.string().optional(),
  userId: z.string().optional(),
});

export const idParamsSchema = z.object({
  id: z.string().min(1),
});

export const runReportSchema = z.object({
  query: reportQuerySchema.optional(),
  format: z.enum(['json', 'csv']).default('json'),
  limit: z.number().int().min(1).max(10_000).default(1000),
});

export const exportReportSchema = z.object({
  format: z.enum(['csv', 'json', 'xlsx']).default('csv'),
  includeHeaders: z.boolean().default(true),
  fileName: z.string().max(200).optional(),
});

export const duplicateReportSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  isPublic: z.boolean().optional(),
});

export const shareReportSchema = z.object({
  isPublic: z.boolean(),
  userIds: z.array(z.string()).optional(),
});

export type ReportVisualization = z.infer<typeof reportVisualizationSchema>;
export type ReportQuery = z.infer<typeof reportQuerySchema>;
export type CreateReportInput = z.infer<typeof createReportSchema>;
export type UpdateReportInput = z.infer<typeof updateReportSchema>;
