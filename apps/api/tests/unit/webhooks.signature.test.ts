import { describe, expect, it } from 'vitest';
import { signPayload, verifySignature } from '../../src/modules/webhooks/service.js';
import { createEndpointSchema } from '../../src/modules/webhooks/schemas.js';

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

  it('formats a Stripe-style signature header payload', () => {
    const sig = signPayload(secret, timestamp, body);
    const header = `t=${timestamp},v1=${sig}`;
    expect(header.startsWith(`t=${timestamp},v1=`)).toBe(true);
    expect(verifySignature(secret, timestamp, body, sig)).toBe(true);
  });
});

describe('createEndpointSchema', () => {
  it('requires a URL and at least one event', () => {
    expect(() =>
      createEndpointSchema.parse({ url: 'not-url', events: ['invoice.paid'] }),
    ).toThrow();
    expect(() =>
      createEndpointSchema.parse({ url: 'https://hooks.example.com/in', events: [] }),
    ).toThrow();
  });

  it('accepts a valid endpoint payload', () => {
    const parsed = createEndpointSchema.parse({
      url: 'https://hooks.example.com/in',
      events: ['invoice.paid', 'subscription.updated'],
      description: 'Billing events',
    });
    expect(parsed.isActive).toBe(true);
    expect(parsed.events).toHaveLength(2);
  });
});
