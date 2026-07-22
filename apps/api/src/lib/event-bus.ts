/**
 * In-process typed event bus for domain events within the API service.
 * Handlers run sequentially per event; failures in one handler do not block others.
 */

export type EventHandler<T = unknown> = (payload: T, meta: EventMeta) => void | Promise<void>;

export interface EventMeta {
  event: string;
  emittedAt: Date;
  correlationId?: string;
  organizationId?: string;
  userId?: string;
}

export interface EmitOptions {
  correlationId?: string;
  organizationId?: string;
  userId?: string;
}

export interface Subscription {
  unsubscribe: () => void;
}

export interface EventBusStats {
  eventCounts: Record<string, number>;
  handlerCounts: Record<string, number>;
  lastEmittedAt: Record<string, string | null>;
}

type HandlerMap = Map<string, Set<EventHandler>>;

export class EventBus {
  private handlers: HandlerMap = new Map();
  private wildcardHandlers: Set<EventHandler> = new Set();
  private stats: EventBusStats = {
    eventCounts: {},
    handlerCounts: {},
    lastEmittedAt: {},
  };

  on<T = unknown>(event: string, handler: EventHandler<T>): Subscription {
    if (!this.handlers.has(event)) {
      this.handlers.set(event, new Set());
    }
    const set = this.handlers.get(event)!;
    set.add(handler as EventHandler);
    this.stats.handlerCounts[event] = set.size;
    return {
      unsubscribe: () => {
        set.delete(handler as EventHandler);
        this.stats.handlerCounts[event] = set.size;
      },
    };
  }

  once<T = unknown>(event: string, handler: EventHandler<T>): Subscription {
    const sub = this.on<T>(event, async (payload, meta) => {
      sub.unsubscribe();
      await handler(payload, meta);
    });
    return sub;
  }

  onAny(handler: EventHandler): Subscription {
    this.wildcardHandlers.add(handler);
    return { unsubscribe: () => this.wildcardHandlers.delete(handler) };
  }

  off(event: string, handler?: EventHandler): void {
    if (!handler) {
      this.handlers.delete(event);
      this.stats.handlerCounts[event] = 0;
      return;
    }
    const set = this.handlers.get(event);
    if (set) {
      set.delete(handler);
      this.stats.handlerCounts[event] = set.size;
    }
  }

  async emit<T = unknown>(event: string, payload: T, options: EmitOptions = {}): Promise<void> {
    const meta: EventMeta = {
      event,
      emittedAt: new Date(),
      correlationId: options.correlationId,
      organizationId: options.organizationId,
      userId: options.userId,
    };

    this.stats.eventCounts[event] = (this.stats.eventCounts[event] ?? 0) + 1;
    this.stats.lastEmittedAt[event] = meta.emittedAt.toISOString();

    const handlers = [
      ...(this.handlers.get(event) ?? []),
      ...this.wildcardHandlers,
    ];

    for (const handler of handlers) {
      try {
        await handler(payload, meta);
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error(`[EventBus] handler error for ${event}:`, err);
      }
    }
  }

  /** Emit multiple events in order (await each before the next). */
  async emitBatch(
    events: Array<{ event: string; payload: unknown; options?: EmitOptions }>,
  ): Promise<void> {
    for (const e of events) {
      await this.emit(e.event, e.payload, e.options);
    }
  }

  listenerCount(event: string): number {
    return (this.handlers.get(event)?.size ?? 0) + this.wildcardHandlers.size;
  }

  getStats(): EventBusStats {
    return {
      eventCounts: { ...this.stats.eventCounts },
      handlerCounts: { ...this.stats.handlerCounts },
      lastEmittedAt: { ...this.stats.lastEmittedAt },
    };
  }

  clear(): void {
    this.handlers.clear();
    this.wildcardHandlers.clear();
    this.stats = { eventCounts: {}, handlerCounts: {}, lastEmittedAt: {} };
  }
}

/** Domain event name constants for type-safe subscriptions. */
export const DomainEvents = {
  CUSTOMER_CREATED: 'crm.customer.created',
  CUSTOMER_UPDATED: 'crm.customer.updated',
  DEAL_WON: 'crm.deal.won',
  DEAL_LOST: 'crm.deal.lost',
  LEAD_CONVERTED: 'crm.lead.converted',
  PROJECT_CREATED: 'projects.project.created',
  TASK_COMPLETED: 'projects.task.completed',
  EMPLOYEE_HIRED: 'hrm.employee.hired',
  LEAVE_APPROVED: 'hrm.leave.approved',
  INVOICE_PAID: 'billing.invoice.paid',
  NOTIFICATION_SENT: 'notifications.sent',
  REPORT_EXPORTED: 'reports.exported',
  WORKFLOW_RUN_STARTED: 'workflows.run.started',
  WORKFLOW_RUN_FINISHED: 'workflows.run.finished',
  FILE_UPLOADED: 'files.uploaded',
  USER_INVITED: 'auth.user.invited',
} as const;

export type DomainEventName = (typeof DomainEvents)[keyof typeof DomainEvents];

/** Payload shapes for common domain events. */
export interface CustomerCreatedPayload {
  customerId: string;
  organizationId: string;
  name: string;
}

export interface DealWonPayload {
  dealId: string;
  organizationId: string;
  amount: number;
  customerId?: string;
}

export interface TaskCompletedPayload {
  taskId: string;
  projectId: string;
  organizationId: string;
  assigneeId?: string;
}

export interface ReportExportedPayload {
  reportId: string;
  fileAssetId: string;
  organizationId: string;
  rowCount: number;
}

/** Singleton bus for the API process. */
let globalBus: EventBus | null = null;

export function getEventBus(): EventBus {
  if (!globalBus) globalBus = new EventBus();
  return globalBus;
}

export function resetEventBus(): void {
  globalBus?.clear();
  globalBus = null;
}

/** Helper to register typed handler with inferred payload. */
export function onDomainEvent<E extends DomainEventName>(
  bus: EventBus,
  event: E,
  handler: EventHandler,
): Subscription {
  return bus.on(event, handler);
}

/** Middleware-style wrapper: emit after successful operation. */
export async function emitAfter<T>(
  bus: EventBus,
  event: string,
  operation: () => Promise<T>,
  payload: (result: T) => unknown,
  options?: EmitOptions,
): Promise<T> {
  const result = await operation();
  await bus.emit(event, payload(result), options);
  return result;
}
