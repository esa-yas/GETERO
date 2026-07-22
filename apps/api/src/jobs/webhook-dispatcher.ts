import type { PrismaClient } from '@getero/database';

/** Default exponential backoff schedule for webhook delivery retries (ms). */
export const WEBHOOK_RETRY_DELAYS_MS = [60_000, 300_000, 900_000, 3_600_000, 14_400_000] as const;

export const MAX_WEBHOOK_ATTEMPTS = WEBHOOK_RETRY_DELAYS_MS.length + 1;

export interface RetryScheduleInput {
  attempts: number;
  now?: Date;
  delaysMs?: readonly number[];
}

export interface RetryScheduleResult {
  nextRetryAt: Date;
  delayMs: number;
  exhausted: boolean;
}

/**
 * Compute the next retry timestamp from the current attempt count.
 * Pure function — safe to unit test without database access.
 */
export function computeNextRetryAt(input: RetryScheduleInput): RetryScheduleResult {
  const { attempts, now = new Date(), delaysMs = WEBHOOK_RETRY_DELAYS_MS } = input;
  const index = Math.max(0, attempts - 1);
  const delayMs = delaysMs[Math.min(index, delaysMs.length - 1)] ?? delaysMs[delaysMs.length - 1];
  const exhausted = attempts >= delaysMs.length + 1;

  return {
    nextRetryAt: new Date(now.getTime() + delayMs),
    delayMs,
    exhausted,
  };
}

export interface WebhookDispatcherResult {
  processed: number;
  rescheduled: number;
  failed: number;
}

export interface WebhookDispatcherOptions {
  batchSize?: number;
  now?: Date;
}

/**
 * Stub worker: picks RETRYING deliveries whose nextRetryAt has elapsed and
 * either reschedules with backoff or marks them FAILED when attempts exhaust.
 */
export async function runWebhookDispatcher(
  prisma: PrismaClient,
  options: WebhookDispatcherOptions = {},
): Promise<WebhookDispatcherResult> {
  const now = options.now ?? new Date();
  const batchSize = options.batchSize ?? 50;

  const due = await prisma.webhookDelivery.findMany({
    where: {
      status: 'RETRYING',
      OR: [{ nextRetryAt: null }, { nextRetryAt: { lte: now } }],
    },
    orderBy: { nextRetryAt: 'asc' },
    take: batchSize,
  });

  let rescheduled = 0;
  let failed = 0;

  for (const delivery of due) {
    const nextAttempts = delivery.attempts + 1;
    const schedule = computeNextRetryAt({ attempts: nextAttempts, now });

    if (schedule.exhausted) {
      await prisma.webhookDelivery.update({
        where: { id: delivery.id },
        data: {
          status: 'FAILED',
          attempts: nextAttempts,
          nextRetryAt: null,
        },
      });
      failed += 1;
      continue;
    }

    await prisma.webhookDelivery.update({
      where: { id: delivery.id },
      data: {
        status: 'RETRYING',
        attempts: nextAttempts,
        nextRetryAt: schedule.nextRetryAt,
      },
    });
    rescheduled += 1;
  }

  return {
    processed: due.length,
    rescheduled,
    failed,
  };
}
