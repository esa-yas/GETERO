import { describe, expect, it } from 'vitest';
import {
  assertExportLimit,
  auditRowToPlainObject,
  bucketAuditTimeline,
  detectAuditAnomalies,
  exportAuditLogsToCsv,
  exportAuditLogsToJson,
  filterAuditByDateRange,
  summarizeAuditByAction,
  summarizeAuditByEntityType,
  summarizeAuditByUser,
} from '../../src/modules/audit/exporters.js';

const sampleRows = [
  {
    id: 'a1',
    organizationId: 'org_1',
    userId: 'u1',
    action: 'customer.create',
    entityType: 'Customer',
    entityId: 'c1',
    ipAddress: '10.0.0.1',
    userAgent: 'Mozilla/5.0',
    metadata: { source: 'api' },
    createdAt: new Date('2026-07-01T10:00:00Z'),
  },
  {
    id: 'a2',
    organizationId: 'org_1',
    userId: 'u1',
    action: 'customer.update',
    entityType: 'Customer',
    entityId: 'c1',
    ipAddress: '10.0.0.1',
    userAgent: null,
    metadata: null,
    createdAt: new Date('2026-07-01T11:00:00Z'),
  },
  {
    id: 'a3',
    organizationId: 'org_1',
    userId: null,
    action: 'system.sync',
    entityType: 'Integration',
    entityId: null,
    ipAddress: null,
    userAgent: null,
    metadata: { job: 'nightly' },
    createdAt: new Date('2026-07-02T03:00:00Z'),
  },
];

describe('exportAuditLogsToCsv', () => {
  it('includes headers by default', () => {
    const csv = exportAuditLogsToCsv(sampleRows);
    expect(csv.split('\n')[0]).toContain('Action');
    expect(csv.split('\n').length).toBe(4);
  });

  it('escapes commas in values', () => {
    const rows = [{ ...sampleRows[0]!, action: 'test,action' }];
    const csv = exportAuditLogsToCsv(rows, { includeHeaders: false });
    expect(csv).toContain('"test,action"');
  });
});

describe('exportAuditLogsToJson', () => {
  it('returns structured export', () => {
    const json = exportAuditLogsToJson(sampleRows);
    expect(json.count).toBe(3);
    expect(json.rows).toHaveLength(3);
  });
});

describe('summaries', () => {
  it('summarizes by action', () => {
    expect(summarizeAuditByAction(sampleRows)).toEqual({
      'customer.create': 1,
      'customer.update': 1,
      'system.sync': 1,
    });
  });

  it('summarizes by entity type', () => {
    expect(summarizeAuditByEntityType(sampleRows)['Customer']).toBe(2);
  });

  it('summarizes by user with system bucket', () => {
    const byUser = summarizeAuditByUser(sampleRows);
    expect(byUser['u1']).toBe(2);
    expect(byUser['__system__']).toBe(1);
  });
});

describe('bucketAuditTimeline', () => {
  it('buckets by day', () => {
    const buckets = bucketAuditTimeline(sampleRows, 'day');
    expect(buckets.length).toBe(2);
    expect(buckets[0]!.count).toBe(2);
  });
});

describe('filterAuditByDateRange', () => {
  it('filters inclusive range', () => {
    const filtered = filterAuditByDateRange(
      sampleRows,
      new Date('2026-07-01T00:00:00Z'),
      new Date('2026-07-01T23:59:59Z'),
    );
    expect(filtered).toHaveLength(2);
  });
});

describe('detectAuditAnomalies', () => {
  it('detects off-hours activity', () => {
    const rows = Array.from({ length: 20 }, (_, i) => ({
      ...sampleRows[2]!,
      id: `n${i}`,
      createdAt: new Date(`2026-07-0${(i % 5) + 1}T03:00:00Z`),
    }));
    const anomalies = detectAuditAnomalies(rows);
    expect(anomalies.some((a) => a.type === 'off_hours')).toBe(true);
  });
});

describe('assertExportLimit', () => {
  it('throws when over limit', () => {
    expect(() => assertExportLimit(sampleRows, 2)).toThrow(/maximum/);
  });
});

describe('auditRowToPlainObject', () => {
  it('maps columns to headers', () => {
    const obj = auditRowToPlainObject(sampleRows[0]!);
    expect(obj['Action']).toBe('customer.create');
  });
});
