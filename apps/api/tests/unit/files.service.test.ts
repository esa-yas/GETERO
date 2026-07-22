import { describe, expect, it } from 'vitest';
import { signFileUrl } from '../../src/modules/files/signing.js';

describe('signFileUrl', () => {
  const storageKey = 'org/org-1/1700000000-abc/report.pdf';
  const secret = 'test-signing-secret';
  const baseUrl = 'https://cdn.example.test';
  const nowSeconds = 1_700_000_000;

  it('builds a signed URL with expiry and signature query params', () => {
    const url = signFileUrl(storageKey, 900, 'GET', { secret, baseUrl, nowSeconds });
    const parsed = new URL(url);

    expect(parsed.origin + parsed.pathname).toBe(`${baseUrl}/${encodeURI(storageKey)}`);
    expect(parsed.searchParams.get('expires')).toBe(String(nowSeconds + 900));
    expect(parsed.searchParams.get('signature')).toMatch(/^[a-f0-9]{64}$/);
  });

  it('is stable for the same inputs', () => {
    const opts = { secret, baseUrl, nowSeconds };
    expect(signFileUrl(storageKey, 900, 'GET', opts)).toBe(
      signFileUrl(storageKey, 900, 'GET', opts),
    );
  });

  it('varies signature when method or storage key changes', () => {
    const opts = { secret, baseUrl, nowSeconds };
    const getUrl = signFileUrl(storageKey, 900, 'GET', opts);
    const putUrl = signFileUrl(storageKey, 900, 'PUT', opts);
    const otherKeyUrl = signFileUrl(`${storageKey}-x`, 900, 'GET', opts);

    expect(getUrl).not.toBe(putUrl);
    expect(getUrl).not.toBe(otherKeyUrl);
  });

  it('encodes storage keys with special characters', () => {
    const key = 'org/org-1/my file (1).pdf';
    const url = signFileUrl(key, 60, 'GET', { secret, baseUrl, nowSeconds });
    expect(url).toContain(encodeURI(key));
  });
});
