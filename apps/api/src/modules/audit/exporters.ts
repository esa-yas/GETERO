/**
 * Audit log export helpers — CSV and JSON formats with streaming-friendly builders.
 */

export interface AuditLogRow {
  id: string;
  organizationId: string;
  userId: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: Date | string;
}

export interface ExportOptions {
  includeHeaders?: boolean;
  dateFormat?: 'iso' | 'unix';
  columns?: AuditColumn[];
  maxMetadataDepth?: number;
}

export type AuditColumn =
  | 'id'
  | 'organizationId'
  | 'userId'
  | 'action'
  | 'entityType'
  | 'entityId'
  | 'ipAddress'
  | 'userAgent'
  | 'metadata'
  | 'createdAt';

const DEFAULT_COLUMNS: AuditColumn[] = [
  'id',
  'userId',
  'action',
  'entityType',
  'entityId',
  'ipAddress',
  'createdAt',
];

const COLUMN_HEADERS: Record<AuditColumn, string> = {
  id: 'ID',
  organizationId: 'Organization ID',
  userId: 'User ID',
  action: 'Action',
  entityType: 'Entity Type',
  entityId: 'Entity ID',
  ipAddress: 'IP Address',
  userAgent: 'User Agent',
  metadata: 'Metadata',
  createdAt: 'Created At',
};

function formatDate(value: Date | string, format: 'iso' | 'unix'): string {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return format === 'unix' ? String(Math.floor(d.getTime() / 1000)) : d.toISOString();
}

function flattenMetadata(
  meta: Record<string, unknown> | null,
  depth = 0,
  maxDepth = 3,
): string {
  if (!meta || depth > maxDepth) return '';
  try {
    return JSON.stringify(meta);
  } catch {
    return '{}';
  }
}

function escapeCsvCell(value: unknown): string {
  if (value == null) return '';
  const s = String(value);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function extractCell(row: AuditLogRow, col: AuditColumn, opts: ExportOptions): string {
  switch (col) {
    case 'id':
      return row.id;
    case 'organizationId':
      return row.organizationId;
    case 'userId':
      return row.userId ?? '';
    case 'action':
      return row.action;
    case 'entityType':
      return row.entityType;
    case 'entityId':
      return row.entityId ?? '';
    case 'ipAddress':
      return row.ipAddress ?? '';
    case 'userAgent':
      return row.userAgent ?? '';
    case 'metadata':
      return flattenMetadata(row.metadata, 0, opts.maxMetadataDepth ?? 3);
    case 'createdAt':
      return formatDate(row.createdAt, opts.dateFormat ?? 'iso');
    default:
      return '';
  }
}

export function auditRowToPlainObject(
  row: AuditLogRow,
  columns: AuditColumn[] = DEFAULT_COLUMNS,
  opts: ExportOptions = {},
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const col of columns) {
    out[COLUMN_HEADERS[col]] = extractCell(row, col, opts);
  }
  return out;
}

export function exportAuditLogsToCsv(
  rows: AuditLogRow[],
  options: ExportOptions = {},
): string {
  const columns = options.columns ?? DEFAULT_COLUMNS;
  const lines: string[] = [];

  if (options.includeHeaders !== false) {
    lines.push(columns.map((c) => escapeCsvCell(COLUMN_HEADERS[c])).join(','));
  }

  for (const row of rows) {
    lines.push(columns.map((c) => escapeCsvCell(extractCell(row, c, options))).join(','));
  }

  return lines.join('\n');
}

export interface AuditJsonExport {
  exportedAt: string;
  count: number;
  columns: string[];
  rows: Record<string, string>[];
}

export function exportAuditLogsToJson(
  rows: AuditLogRow[],
  options: ExportOptions = {},
): AuditJsonExport {
  const columns = options.columns ?? DEFAULT_COLUMNS;
  return {
    exportedAt: new Date().toISOString(),
    count: rows.length,
    columns: columns.map((c) => COLUMN_HEADERS[c]),
    rows: rows.map((r) => auditRowToPlainObject(r, columns, options)),
  };
}

export function exportAuditLogsToJsonString(
  rows: AuditLogRow[],
  options: ExportOptions = {},
  pretty = false,
): string {
  const payload = exportAuditLogsToJson(rows, options);
  return pretty ? JSON.stringify(payload, null, 2) : JSON.stringify(payload);
}

export function summarizeAuditByAction(rows: AuditLogRow[]): Record<string, number> {
  const summary: Record<string, number> = {};
  for (const row of rows) {
    summary[row.action] = (summary[row.action] ?? 0) + 1;
  }
  return summary;
}

export function summarizeAuditByEntityType(rows: AuditLogRow[]): Record<string, number> {
  const summary: Record<string, number> = {};
  for (const row of rows) {
    summary[row.entityType] = (summary[row.entityType] ?? 0) + 1;
  }
  return summary;
}

export function summarizeAuditByUser(rows: AuditLogRow[]): Record<string, number> {
  const summary: Record<string, number> = {};
  for (const row of rows) {
    const key = row.userId ?? '__system__';
    summary[key] = (summary[key] ?? 0) + 1;
  }
  return summary;
}

export interface AuditTimelineBucket {
  bucket: string;
  count: number;
  actions: Record<string, number>;
}

export function bucketAuditTimeline(
  rows: AuditLogRow[],
  granularity: 'hour' | 'day' = 'day',
): AuditTimelineBucket[] {
  const buckets = new Map<string, AuditTimelineBucket>();

  for (const row of rows) {
    const d = row.createdAt instanceof Date ? row.createdAt : new Date(row.createdAt);
    let key: string;
    if (granularity === 'hour') {
      key = `${d.toISOString().slice(0, 13)}:00:00.000Z`;
    } else {
      key = d.toISOString().slice(0, 10);
    }

    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = { bucket: key, count: 0, actions: {} };
      buckets.set(key, bucket);
    }
    bucket.count += 1;
    bucket.actions[row.action] = (bucket.actions[row.action] ?? 0) + 1;
  }

  return [...buckets.values()].sort((a, b) => a.bucket.localeCompare(b.bucket));
}

export function filterAuditByDateRange(
  rows: AuditLogRow[],
  from?: Date,
  to?: Date,
): AuditLogRow[] {
  return rows.filter((row) => {
    const d = row.createdAt instanceof Date ? row.createdAt : new Date(row.createdAt);
    if (from && d < from) return false;
    if (to && d > to) return false;
    return true;
  });
}

export interface AuditAnomaly {
  type: 'ip_burst' | 'action_spike' | 'off_hours';
  detail: string;
  score: number;
  relatedIds: string[];
}

export function detectAuditAnomalies(rows: AuditLogRow[]): AuditAnomaly[] {
  const anomalies: AuditAnomaly[] = [];
  const byIp = new Map<string, AuditLogRow[]>();

  for (const row of rows) {
    if (!row.ipAddress) continue;
    const list = byIp.get(row.ipAddress) ?? [];
    list.push(row);
    byIp.set(row.ipAddress, list);
  }

  for (const [ip, ipRows] of byIp) {
    if (ipRows.length >= 50) {
      anomalies.push({
        type: 'ip_burst',
        detail: `${ipRows.length} events from IP ${ip} in window`,
        score: Math.min(100, ipRows.length),
        relatedIds: ipRows.slice(0, 10).map((r) => r.id),
      });
    }
  }

  const actionCounts = summarizeAuditByAction(rows);
  const avg = rows.length / Math.max(1, Object.keys(actionCounts).length);
  for (const [action, count] of Object.entries(actionCounts)) {
    if (count > avg * 5 && count >= 20) {
      anomalies.push({
        type: 'action_spike',
        detail: `Action "${action}" occurred ${count} times (avg ${avg.toFixed(1)})`,
        score: Math.min(100, Math.round((count / avg) * 10)),
        relatedIds: rows.filter((r) => r.action === action).slice(0, 5).map((r) => r.id),
      });
    }
  }

  const offHours = rows.filter((r) => {
    const d = r.createdAt instanceof Date ? r.createdAt : new Date(r.createdAt);
    const hour = d.getUTCHours();
    return hour < 6 || hour > 22;
  });
  if (offHours.length >= 10 && offHours.length / rows.length > 0.3) {
    anomalies.push({
      type: 'off_hours',
      detail: `${offHours.length} events outside 06:00–22:00 UTC`,
      score: Math.round((offHours.length / rows.length) * 100),
      relatedIds: offHours.slice(0, 5).map((r) => r.id),
    });
  }

  return anomalies.sort((a, b) => b.score - a.score);
}

export function* auditLogsToNdjson(
  rows: AuditLogRow[],
  options: ExportOptions = {},
): Generator<string> {
  const columns = options.columns ?? DEFAULT_COLUMNS;
  for (const row of rows) {
    yield JSON.stringify(auditRowToPlainObject(row, columns, options));
  }
}

export function assertExportLimit(rows: AuditLogRow[], maxRows = 100_000): void {
  if (rows.length > maxRows) {
    throw new Error(`Export exceeds maximum of ${maxRows} rows (${rows.length} requested)`);
  }
}
