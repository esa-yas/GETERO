import { describe, expect, it } from 'vitest';
import { hasPermission } from '../../src/plugins/rbac.js';
import { AppError } from '../../src/utils/errors.js';
import { buildCursorPage, buildOffsetPage, offsetArgs } from '../../src/utils/pagination.js';
import { hashToken, slugify } from '../../src/utils/crypto.js';

describe('hasPermission', () => {
  it('matches exact permission codes', () => {
    expect(hasPermission(['crm:read'], 'crm:read')).toBe(true);
    expect(hasPermission(['crm:read'], 'crm:write')).toBe(false);
  });

  it('supports module manage as wildcard', () => {
    expect(hasPermission(['crm:manage'], 'crm:leads:read')).toBe(true);
    expect(hasPermission(['crm:manage'], 'crm:write')).toBe(true);
  });

  it('maps fine-grained permissions to module:action', () => {
    expect(hasPermission(['crm:read'], 'crm:leads:read')).toBe(true);
    expect(hasPermission(['crm:write'], 'crm:leads:read')).toBe(true);
    expect(hasPermission(['crm:write'], 'crm:leads:write')).toBe(true);
  });

  it('supports wildcards', () => {
    expect(hasPermission(['*'], 'anything:here')).toBe(true);
    expect(hasPermission(['crm:*'], 'crm:delete')).toBe(true);
  });
});

describe('AppError', () => {
  it('creates structured errors', () => {
    const err = AppError.unauthorized('Nope');
    expect(err.statusCode).toBe(401);
    expect(err.code).toBe('UNAUTHORIZED');
    expect(err.message).toBe('Nope');
  });
});

describe('pagination helpers', () => {
  it('computes offset args', () => {
    expect(offsetArgs({ page: 3, limit: 10, sortOrder: 'desc' })).toEqual({
      skip: 20,
      take: 10,
      page: 3,
      limit: 10,
    });
  });

  it('builds offset pages', () => {
    const page = buildOffsetPage([1, 2], 25, 1, 10);
    expect(page.meta.totalPages).toBe(3);
    expect(page.meta.hasNext).toBe(true);
  });

  it('builds cursor pages', () => {
    const rows = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    const page = buildCursorPage(rows, 2);
    expect(page.data).toHaveLength(2);
    expect(page.meta.hasMore).toBe(true);
    expect(page.meta.nextCursor).toBe('b');
  });
});

describe('crypto helpers', () => {
  it('hashes tokens deterministically', () => {
    expect(hashToken('abc')).toBe(hashToken('abc'));
    expect(hashToken('abc')).not.toBe(hashToken('abd'));
  });

  it('slugifies names', () => {
    expect(slugify('Acme Corp!')).toBe('acme-corp');
  });
});
