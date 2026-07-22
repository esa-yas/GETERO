import { describe, expect, it, vi } from 'vitest';
import { computeBackoffDelay, retry } from '../../src/utils/retry.js';

describe('computeBackoffDelay', () => {
  it('grows exponentially up to maxDelayMs', () => {
    vi.spyOn(Math, 'random').mockReturnValue(1);
    expect(computeBackoffDelay(1, { baseDelayMs: 100, maxDelayMs: 1000, jitter: false })).toBe(
      100,
    );
    expect(computeBackoffDelay(2, { baseDelayMs: 100, maxDelayMs: 1000, jitter: false })).toBe(
      200,
    );
    expect(computeBackoffDelay(10, { baseDelayMs: 100, maxDelayMs: 1000, jitter: false })).toBe(
      1000,
    );
    vi.restoreAllMocks();
  });

  it('applies jitter within the computed delay window', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const delay = computeBackoffDelay(2, { baseDelayMs: 100, maxDelayMs: 1000, jitter: true });
    expect(delay).toBe(100);
    vi.restoreAllMocks();
  });
});

describe('retry', () => {
  it('returns on first success', async () => {
    const fn = vi.fn().mockResolvedValue('ok');
    await expect(retry(fn)).resolves.toBe('ok');
    expect(fn).toHaveBeenCalledOnce();
  });

  it('retries until success and respects maxAttempts', async () => {
    const fn = vi
      .fn()
      .mockRejectedValueOnce(new Error('transient'))
      .mockRejectedValueOnce(new Error('transient'))
      .mockResolvedValue('done');
    const sleep = vi.fn().mockResolvedValue(undefined);

    await expect(retry(fn, { maxAttempts: 3, sleep, jitter: false })).resolves.toBe('done');
    expect(fn).toHaveBeenCalledTimes(3);
    expect(sleep).toHaveBeenCalledTimes(2);
  });

  it('throws the last error when attempts are exhausted', async () => {
    const err = new Error('fatal');
    const fn = vi.fn().mockRejectedValue(err);
    const sleep = vi.fn().mockResolvedValue(undefined);

    await expect(retry(fn, { maxAttempts: 2, sleep })).rejects.toBe(err);
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('honors shouldRetry to stop early', async () => {
    const err = new Error('non-retryable');
    const fn = vi.fn().mockRejectedValue(err);
    const sleep = vi.fn().mockResolvedValue(undefined);

    await expect(
      retry(fn, {
        maxAttempts: 5,
        sleep,
        shouldRetry: () => false,
      }),
    ).rejects.toBe(err);
    expect(fn).toHaveBeenCalledOnce();
    expect(sleep).not.toHaveBeenCalled();
  });
});
