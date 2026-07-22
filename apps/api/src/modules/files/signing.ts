import { createHmac } from 'node:crypto';

const DEFAULT_SECRET =
  process.env.FILE_SIGNING_SECRET ?? process.env.JWT_SECRET ?? 'dev-file-signing-secret';

export interface SignFileUrlOptions {
  secret?: string;
  baseUrl?: string;
  /** Unix timestamp in seconds used as expiry anchor. Defaults to now. */
  nowSeconds?: number;
}

/** Produce a signed, expiring URL string (object-store agnostic). */
export function signFileUrl(
  storageKey: string,
  expiresInSeconds: number,
  method: string,
  options: SignFileUrlOptions = {},
): string {
  const secret = options.secret ?? DEFAULT_SECRET;
  const base = options.baseUrl ?? process.env.FILE_STORAGE_BASE_URL ?? 'https://files.getero.local';
  const now = options.nowSeconds ?? Math.floor(Date.now() / 1000);
  const expires = now + expiresInSeconds;
  const payload = `${method}:${storageKey}:${expires}`;
  const signature = createHmac('sha256', secret).update(payload).digest('hex');
  const params = new URLSearchParams({ expires: String(expires), signature });
  return `${base}/${encodeURI(storageKey)}?${params.toString()}`;
}
