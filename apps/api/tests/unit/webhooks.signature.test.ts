import { describe, expect, it } from 'vitest';
import { signPayload, verifySignature } from '../../src/modules/webhooks/service.js';
import { mintApiKey } from '../../src/modules/integrations/service.js';

describe('webhook signatures', () => {
  const secret = 'whsec_test_secret';
  const body = JSON.stringify({ event: 'ping', data: { ok: true } });
  const timestamp = 1_700_000_000;

  it('produces a stable hex signature', () => {
    const sig = signPayload(secret, timestamp, body);
    expect(sig).toMatch(/^[a-f0-9]{64}$/);
    expect(signPayload(secret, timestamp, body)).toBe(sig);
  });

  it('verifies a valid signature', () => {
    const sig = signPayload(secret, timestamp, body);
    expect(verifySignature(secret, timestamp, body, sig)).toBe(true);
  });

  it('rejects tampered payloads and wrong secrets', () => {
    const sig = signPayload(secret, timestamp, body);
    expect(verifySignature(secret, timestamp, body + 'x', sig)).toBe(false);
    expect(verifySignature('other', timestamp, body, sig)).toBe(false);
    expect(verifySignature(secret, timestamp + 1, body, sig)).toBe(false);
  });
});

describe('mintApiKey', () => {
  it('mints a prefixed key with matching prefix and unique hash', () => {
    const a = mintApiKey();
    const b = mintApiKey();
    expect(a.raw.startsWith('gk_live_')).toBe(true);
    expect(a.raw.startsWith(a.prefix)).toBe(true);
    expect(a.prefix).toHaveLength(12);
    expect(a.hash).toMatch(/^[a-f0-9]{64}$/);
    expect(a.raw).not.toBe(b.raw);
    expect(a.hash).not.toBe(b.hash);
  });
});
