import { describe, expect, it } from 'vitest';
import {
  CACHE_PREFIX,
  entityCacheKey,
  idempotencyCacheKey,
  listCacheKey,
  sessionCacheKey,
  tenantKey,
} from '../../src/utils/cache-keys.js';

describe('tenantKey', () => {
  it('builds a tenant-scoped root key', () => {
    expect(tenantKey('org-123')).toBe(`${CACHE_PREFIX}:org:org-123`);
  });

  it('joins additional segments', () => {
    expect(tenantKey('org-123', 'billing', 'summary')).toBe(
      `${CACHE_PREFIX}:org:org-123:billing:summary`,
    );
  });

  it('sanitizes colons in segments', () => {
    expect(tenantKey('org:1', 'scope:part')).toBe(`${CACHE_PREFIX}:org:org_1:scope_part`);
  });

  it('rejects empty segments', () => {
    expect(() => tenantKey('org-1', '  ')).toThrow(RangeError);
  });
});

describe('entity and list cache keys', () => {
  it('builds entity cache keys', () => {
    expect(entityCacheKey('org-1', 'invoice', 'inv-9')).toBe(
      `${CACHE_PREFIX}:org:org-1:entity:invoice:inv-9`,
    );
  });

  it('builds list cache keys with fingerprint', () => {
    expect(listCacheKey('org-1', 'customer', 'page=2&search=acme')).toBe(
      `${CACHE_PREFIX}:org:org-1:list:customer:page=2&search=acme`,
    );
  });
});

describe('session and idempotency cache keys', () => {
  it('builds session cache keys', () => {
    expect(sessionCacheKey('org-1', 'user-42')).toBe(
      `${CACHE_PREFIX}:org:org-1:session:user-42`,
    );
  });

  it('builds idempotency cache keys', () => {
    expect(idempotencyCacheKey('org-1', 'billing.invoice', 'abc123hash')).toBe(
      `${CACHE_PREFIX}:org:org-1:idempotency:billing.invoice:abc123hash`,
    );
  });
});
