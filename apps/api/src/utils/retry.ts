export interface RetryOptions {
  /** Total attempts including the first call. Default 3. */
  maxAttempts?: number;
  /** Base delay in milliseconds before exponential growth. Default 100. */
  baseDelayMs?: number;
  /** Upper bound for computed delay. Default 30_000. */
  maxDelayMs?: number;
  /** Apply full jitter in `[0, delay]`. Default true. */
  jitter?: boolean;
  /** Optional hook to skip retry for non-transient errors. */
  shouldRetry?: (error: unknown, attempt: number) => boolean;
  /** Inject clock for tests. */
  sleep?: (ms: number) => Promise<void>;
}

const DEFAULTS = {
  maxAttempts: 3,
  baseDelayMs: 100,
  maxDelayMs: 30_000,
  jitter: true,
} as const;

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Compute exponential backoff delay for a 1-based attempt index. */
export function computeBackoffDelay(
  attempt: number,
  options: Pick<RetryOptions, 'baseDelayMs' | 'maxDelayMs' | 'jitter'> = {},
): number {
  const baseDelayMs = options.baseDelayMs ?? DEFAULTS.baseDelayMs;
  const maxDelayMs = options.maxDelayMs ?? DEFAULTS.maxDelayMs;
  const jitter = options.jitter ?? DEFAULTS.jitter;

  const exp = Math.max(attempt - 1, 0);
  const raw = Math.min(baseDelayMs * 2 ** exp, maxDelayMs);
  if (!jitter) return raw;
  return Math.floor(Math.random() * raw);
}

/**
 * Retry an async function with exponential backoff and optional jitter.
 * Re-throws the last error when attempts are exhausted.
 */
export async function retry<T>(fn: () => Promise<T>, options: RetryOptions = {}): Promise<T> {
  const maxAttempts = options.maxAttempts ?? DEFAULTS.maxAttempts;
  const sleep = options.sleep ?? defaultSleep;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const isLast = attempt >= maxAttempts;
      const allowRetry = options.shouldRetry?.(error, attempt) ?? true;
      if (isLast || !allowRetry) break;
      const delay = computeBackoffDelay(attempt + 1, options);
      if (delay > 0) await sleep(delay);
    }
  }

  throw lastError;
}
