import { describe, expect, it, vi } from 'vitest';
import {
  DomainEvents,
  EventBus,
  emitAfter,
  getEventBus,
  resetEventBus,
} from '../../src/lib/event-bus.js';

describe('EventBus', () => {
  let bus: EventBus;

  beforeEach(() => {
    bus = new EventBus();
  });

  it('calls registered handler on emit', async () => {
    const handler = vi.fn();
    bus.on('test.event', handler);
    await bus.emit('test.event', { foo: 'bar' });
    expect(handler).toHaveBeenCalledOnce();
    expect(handler.mock.calls[0]![0]).toEqual({ foo: 'bar' });
  });

  it('once handler fires only once', async () => {
    const handler = vi.fn();
    bus.once('test.once', handler);
    await bus.emit('test.once', {});
    await bus.emit('test.once', {});
    expect(handler).toHaveBeenCalledOnce();
  });

  it('wildcard handlers receive all events', async () => {
    const handler = vi.fn();
    bus.onAny(handler);
    await bus.emit('a', 1);
    await bus.emit('b', 2);
    expect(handler).toHaveBeenCalledTimes(2);
  });

  it('unsubscribe stops handler', async () => {
    const handler = vi.fn();
    const sub = bus.on('x', handler);
    sub.unsubscribe();
    await bus.emit('x', {});
    expect(handler).not.toHaveBeenCalled();
  });

  it('tracks stats', async () => {
    await bus.emit('stats.test', {});
    await bus.emit('stats.test', {});
    const stats = bus.getStats();
    expect(stats.eventCounts['stats.test']).toBe(2);
  });

  it('continues after handler error', async () => {
    const bad = vi.fn().mockRejectedValue(new Error('fail'));
    const good = vi.fn();
    bus.on('err.test', bad);
    bus.on('err.test', good);
    await bus.emit('err.test', {});
    expect(good).toHaveBeenCalledOnce();
  });

  it('emitBatch processes in order', async () => {
    const order: number[] = [];
    bus.on('batch.a', () => { order.push(1); });
    bus.on('batch.b', () => { order.push(2); });
    await bus.emitBatch([
      { event: 'batch.a', payload: {} },
      { event: 'batch.b', payload: {} },
    ]);
    expect(order).toEqual([1, 2]);
  });
});

describe('emitAfter', () => {
  it('emits after successful operation', async () => {
    const bus = new EventBus();
    const handler = vi.fn();
    bus.on('after.test', handler);
    const result = await emitAfter(
      bus,
      'after.test',
      async () => ({ id: '123' }),
      (r) => r,
    );
    expect(result.id).toBe('123');
    expect(handler).toHaveBeenCalledOnce();
  });
});

describe('getEventBus singleton', () => {
  afterEach(() => resetEventBus());

  it('returns same instance', () => {
    expect(getEventBus()).toBe(getEventBus());
  });
});

describe('DomainEvents', () => {
  it('has expected event names', () => {
    expect(DomainEvents.DEAL_WON).toBe('crm.deal.won');
    expect(DomainEvents.REPORT_EXPORTED).toBe('reports.exported');
  });
});
