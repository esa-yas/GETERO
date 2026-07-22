import { describe, expect, it } from 'vitest';
import {
  WEBHOOK_RETRY_DELAYS_MS,
  computeNextRetryAt,
} from '../../src/jobs/webhook-dispatcher.js';

describe('computeNextRetryAt', () => {
  const base = new Date('2026-07-22T12:00:00.000Z');

  it('uses the first delay for the initial retry', () => {
    const result = computeNextRetryAt({ attempts: 1, now: base });
    expect(result.delayMs).toBe(WEBHOOK_RETRY_DELAYS_MS[0]);
    expect(result.nextRetryAt.toISOString()).toBe('2026-07-22T12:01:00.000Z');
    expect(result.exhausted).toBe(false);
  });

  it('escalates delay on subsequent attempts', () => {
    const second = computeNextRetryAt({ attempts: 2, now: base });
    const third = computeNextRetryAt({ attempts: 3, now: base });
    expect(second.delayMs).toBe(WEBHOOK_RETRY_DELAYS_MS[1]);
    expect(third.delayMs).toBe(WEBHOOK_RETRY_DELAYS_MS[2]);
    expect(second.nextRetryAt.getTime()).toBeGreaterThan(base.getTime());
    expect(third.nextRetryAt.getTime()).toBeGreaterThan(second.nextRetryAt.getTime());
  });

  it('caps delay at the last schedule entry for high attempt counts', () => {
    const result = computeNextRetryAt({ attempts: 99, now: base });
    expect(result.delayMs).toBe(WEBHOOK_RETRY_DELAYS_MS[WEBHOOK_RETRY_DELAYS_MS.length - 1]);
  });

  it('marks retries exhausted after max attempts', () => {
    const result = computeNextRetryAt({
      attempts: WEBHOOK_RETRY_DELAYS_MS.length + 1,
      now: base,
    });
    expect(result.exhausted).toBe(true);
  });

  it('accepts a custom delay schedule', () => {
    const custom = [1000, 2000] as const;
    const result = computeNextRetryAt({ attempts: 2, now: base, delaysMs: custom });
    expect(result.delayMs).toBe(2000);
    expect(result.nextRetryAt.toISOString()).toBe('2026-07-22T12:00:02.000Z');
  });
});
