/** Root namespace for Getero Redis keys. */
export const CACHE_PREFIX = 'getero';

function sanitizeSegment(segment: string): string {
  const trimmed = segment.trim();
  if (!trimmed) {
    throw new RangeError('Cache key segment must not be empty');
  }
  return trimmed.replace(/:/g, '_');
}

/** Build a tenant-scoped cache key: `getero:org:<orgId>:part:...`. */
export function tenantKey(organizationId: string, ...parts: string[]): string {
  const org = sanitizeSegment(organizationId);
  const suffix = parts.map(sanitizeSegment).join(':');
  return suffix ? `${CACHE_PREFIX}:org:${org}:${suffix}` : `${CACHE_PREFIX}:org:${org}`;
}

/** Cache key for a single entity record. */
export function entityCacheKey(
  organizationId: string,
  entity: string,
  id: string,
): string {
  return tenantKey(organizationId, 'entity', entity, id);
}

/** Cache key for a paginated or filtered list response. */
export function listCacheKey(
  organizationId: string,
  entity: string,
  fingerprint: string,
): string {
  return tenantKey(organizationId, 'list', entity, fingerprint);
}

/** Cache key for user session data within a tenant context. */
export function sessionCacheKey(organizationId: string, userId: string): string {
  return tenantKey(organizationId, 'session', userId);
}

/** Cache key for idempotency replay records. */
export function idempotencyCacheKey(organizationId: string, scope: string, keyHash: string): string {
  return tenantKey(organizationId, 'idempotency', scope, keyHash);
}
