import { describe, expect, it } from 'vitest';
import {
  QueryBuilder,
  buildOrderBy,
  buildPagination,
  buildWhere,
  collectFieldFilters,
  compactWhere,
  mergeWhere,
  parseQueryParams,
  querySpecCacheKey,
} from '../../src/lib/query-builder.js';

describe('buildWhere', () => {
  it('applies eq filter', () => {
    const where = buildWhere({ filters: [{ field: 'status', operator: 'eq', value: 'ACTIVE' }] });
    expect(where).toEqual({ status: 'ACTIVE' });
  });

  it('combines search OR with base filters', () => {
    const where = buildWhere(
      { search: { fields: ['name', 'email'], term: 'acme' } },
      { organizationId: 'org_1' },
    );
    expect(where.AND).toHaveLength(2);
    expect(where.AND![1]).toHaveProperty('OR');
  });

  it('builds nested OR group', () => {
    const where = buildWhere({
      filters: {
        logic: 'or',
        filters: [
          { field: 'status', operator: 'eq', value: 'OPEN' },
          { field: 'status', operator: 'eq', value: 'WON' },
        ],
      },
    });
    expect(where).toEqual({
      OR: [{ status: 'OPEN' }, { status: 'WON' }],
    });
  });
});

describe('QueryBuilder', () => {
  it('chains filters and pagination', () => {
    const q = QueryBuilder.create({ organizationId: 'org_1' })
      .eq('status', 'ACTIVE')
      .contains('name', 'harbor')
      .sort('createdAt', 'desc')
      .page(2, 50)
      .build();

    expect(q.skip).toBe(50);
    expect(q.take).toBe(50);
    expect(q.page).toBe(2);
    expect(q.where.AND).toBeDefined();
    expect(q.orderBy).toEqual([{ createdAt: 'desc' }]);
  });

  it('supports between and in operators', () => {
    const q = QueryBuilder.create()
      .between('amount', 1000, 5000)
      .in('stage', ['proposal', 'negotiation'])
      .build();
    expect(q.where.AND).toBeDefined();
  });
});

describe('buildPagination', () => {
  it('defaults to page 1 limit 20', () => {
    expect(buildPagination({})).toEqual({ skip: 0, take: 20, page: 1, limit: 20 });
  });

  it('caps limit at 100', () => {
    expect(buildPagination({ limit: 500 }).limit).toBe(100);
  });
});

describe('buildOrderBy', () => {
  it('defaults to createdAt desc', () => {
    expect(buildOrderBy()).toEqual([{ createdAt: 'desc' }]);
  });
});

describe('parseQueryParams', () => {
  it('parses page limit and search', () => {
    const spec = parseQueryParams({ page: '3', limit: '25', q: 'test', sortBy: 'name', sortOrder: 'asc' });
    expect(spec.page).toBe(3);
    expect(spec.limit).toBe(25);
    expect(spec.search?.term).toBe('test');
    expect(spec.sort?.[0]).toEqual({ field: 'name', direction: 'asc' });
  });
});

describe('mergeWhere and compactWhere', () => {
  it('merges with AND', () => {
    expect(mergeWhere({ a: 1 }, { b: 2 })).toEqual({ AND: [{ a: 1 }, { b: 2 }] });
  });

  it('compacts nested objects', () => {
    expect(compactWhere({ a: 1, b: undefined, c: { d: 2, e: undefined } })).toEqual({ a: 1, c: { d: 2 } });
  });
});

describe('collectFieldFilters', () => {
  it('flattens nested groups', () => {
    const filters = collectFieldFilters({
      logic: 'and',
      filters: [
        { field: 'a', operator: 'eq', value: 1 },
        { logic: 'or', filters: [{ field: 'b', operator: 'eq', value: 2 }] },
      ],
    });
    expect(filters).toHaveLength(2);
  });
});

describe('querySpecCacheKey', () => {
  it('is stable for same spec', () => {
    const spec = { page: 1, sort: [{ field: 'name', direction: 'asc' as const }] };
    expect(querySpecCacheKey(spec)).toBe(querySpecCacheKey(spec));
  });
});
