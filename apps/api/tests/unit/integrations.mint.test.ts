import { describe, expect, it } from 'vitest';
import { mintApiKey } from '../../src/modules/integrations/service.js';
import { hashToken } from '../../src/utils/crypto.js';

describe('mintApiKey', () => {
  it('returns a live-prefixed raw key with stable prefix and hash', () => {
    const key = mintApiKey();
    expect(key.raw.startsWith('gk_live_')).toBe(true);
    expect(key.prefix).toBe(key.raw.slice(0, 12));
    expect(key.hash).toBe(hashToken(key.raw));
    expect(key.hash).toMatch(/^[a-f0-9]{64}$/);
  });

  it('mints unique raw keys and hashes across many calls', () => {
    const keys = Array.from({ length: 50 }, () => mintApiKey());
    const raws = new Set(keys.map((k) => k.raw));
    const hashes = new Set(keys.map((k) => k.hash));
    const prefixes = new Set(keys.map((k) => k.prefix));

    expect(raws.size).toBe(50);
    expect(hashes.size).toBe(50);
    expect(prefixes.size).toBeGreaterThan(1);
  });

  it('never stores the raw key in the hash field', () => {
    const key = mintApiKey();
    expect(key.hash).not.toBe(key.raw);
    expect(key.hash).not.toContain(key.raw);
  });
});
