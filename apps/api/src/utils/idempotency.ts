import { createHash } from 'node:crypto';

const KEY_MAX_LENGTH = 256;

/** Normalize a client-supplied idempotency key for storage and comparison. */
export function normalizeIdempotencyKey(key: string): string {
  const trimmed = key.trim();
  if (!trimmed) {
    throw new RangeError('Idempotency key must not be empty');
  }
  if (trimmed.length > KEY_MAX_LENGTH) {
    throw new RangeError(`Idempotency key must be at most ${KEY_MAX_LENGTH} characters`);
  }
  return trimmed;
}

/** Hash an idempotency key for compact Redis / DB storage. */
export function hashIdempotencyKey(key: string): string {
  const normalized = normalizeIdempotencyKey(key);
  return createHash('sha256').update(normalized).digest('hex');
}

/** Build a tenant-scoped idempotency namespace key. */
export function buildIdempotencyKey(
  organizationId: string,
  scope: string,
  clientKey: string,
): string {
  const org = organizationId.trim();
  const scoped = scope.trim();
  if (!org || !scoped) {
    throw new RangeError('organizationId and scope are required');
  }
  const normalized = normalizeIdempotencyKey(clientKey);
  return `${org}:${scoped}:${normalized}`;
}
