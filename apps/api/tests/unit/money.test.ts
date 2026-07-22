import { describe, expect, it } from 'vitest';
import {
  addCents,
  allocateCents,
  assertCents,
  formatMoney,
  parseMoney,
  subtractCents,
} from '../../src/utils/money.js';

describe('addCents', () => {
  it('sums integer cent amounts', () => {
    expect(addCents(100, 250, 50)).toBe(400);
  });

  it('rejects non-integer inputs', () => {
    expect(() => addCents(10.5)).toThrow(RangeError);
  });
});

describe('subtractCents', () => {
  it('returns the difference in cents', () => {
    expect(subtractCents(5000, 1250)).toBe(3750);
  });
});

describe('allocateCents', () => {
  it('splits proportionally and preserves the total', () => {
    const parts = allocateCents(100, [
      { key: 'a', weight: 1 },
      { key: 'b', weight: 1 },
      { key: 'c', weight: 1 },
    ]);
    expect(parts).toHaveLength(3);
    expect(parts.reduce((sum, row) => sum + row.cents, 0)).toBe(100);
  });

  it('uses largest-remainder for uneven splits', () => {
    const parts = allocateCents(100, [
      { key: 'a', weight: 1 },
      { key: 'b', weight: 1 },
      { key: 'c', weight: 1 },
    ]);
    const values = parts.map((row) => row.cents).sort();
    expect(values).toEqual([33, 33, 34]);
  });

  it('handles weighted allocation', () => {
    const parts = allocateCents(1000, [
      { key: 'platform', weight: 70 },
      { key: 'partner', weight: 30 },
    ]);
    expect(parts.find((row) => row.key === 'platform')?.cents).toBe(700);
    expect(parts.find((row) => row.key === 'partner')?.cents).toBe(300);
  });

  it('rejects zero total weight', () => {
    expect(() => allocateCents(100, [{ key: 'x', weight: 0 }])).toThrow(RangeError);
  });
});

describe('formatMoney', () => {
  it('formats USD cents with two decimal places', () => {
    expect(formatMoney(12345)).toBe('$123.45');
  });

  it('includes an explicit sign when requested', () => {
    expect(formatMoney(500, { showSign: true })).toBe('+$5.00');
    expect(formatMoney(-500, { showSign: true })).toBe('-$5.00');
  });
});

describe('parseMoney', () => {
  it('parses decimal strings to cents', () => {
    expect(parseMoney('$12.34')).toBe(1234);
    expect(parseMoney('12.345')).toBe(1235);
  });

  it('rejects invalid strings', () => {
    expect(() => parseMoney('')).toThrow(RangeError);
    expect(() => parseMoney('abc')).toThrow(RangeError);
  });
});

describe('assertCents', () => {
  it('passes for integers', () => {
    expect(() => assertCents(42)).not.toThrow();
  });

  it('throws for fractional cents', () => {
    expect(() => assertCents(1.2)).toThrow(RangeError);
  });
});
