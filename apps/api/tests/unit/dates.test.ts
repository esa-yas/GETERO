import { describe, expect, it } from 'vitest';
import {
  addDays,
  businessDaysBetween,
  isWithinRange,
  monthBoundaries,
  quarterBoundaries,
  rangesOverlap,
  weekBoundaries,
} from '../../src/utils/dates.js';

describe('monthBoundaries', () => {
  it('returns inclusive UTC month start/end', () => {
    const { start, end } = monthBoundaries('2024-03-15T12:00:00.000Z');
    expect(start.toISOString()).toBe('2024-03-01T00:00:00.000Z');
    expect(end.toISOString()).toBe('2024-03-31T23:59:59.999Z');
  });
});

describe('quarterBoundaries', () => {
  it('returns Q2 boundaries for May dates', () => {
    const { start, end } = quarterBoundaries('2024-05-10T00:00:00.000Z');
    expect(start.toISOString()).toBe('2024-04-01T00:00:00.000Z');
    expect(end.toISOString()).toBe('2024-06-30T23:59:59.999Z');
  });
});

describe('weekBoundaries', () => {
  it('uses Monday as the week start', () => {
    const { start, end } = weekBoundaries('2024-03-13T15:00:00.000Z'); // Wednesday
    expect(start.toISOString()).toBe('2024-03-11T00:00:00.000Z');
    expect(end.toISOString()).toBe('2024-03-17T23:59:59.999Z');
  });
});

describe('rangesOverlap', () => {
  const a = {
    start: new Date('2024-01-10T00:00:00.000Z'),
    end: new Date('2024-01-20T00:00:00.000Z'),
  };

  it('detects overlapping ranges', () => {
    const b = {
      start: new Date('2024-01-15T00:00:00.000Z'),
      end: new Date('2024-01-25T00:00:00.000Z'),
    };
    expect(rangesOverlap(a, b)).toBe(true);
  });

  it('treats touching endpoints as non-overlapping by default', () => {
    const b = {
      start: new Date('2024-01-20T00:00:00.000Z'),
      end: new Date('2024-01-30T00:00:00.000Z'),
    };
    expect(rangesOverlap(a, b)).toBe(false);
    expect(rangesOverlap(a, b, { inclusive: true })).toBe(true);
  });
});

describe('businessDaysBetween', () => {
  it('counts weekdays inclusively', () => {
    // Mon 2024-01-08 through Fri 2024-01-12 => 5 business days
    expect(
      businessDaysBetween('2024-01-08T00:00:00.000Z', '2024-01-12T00:00:00.000Z'),
    ).toBe(5);
  });

  it('skips weekends', () => {
    // Fri 2024-01-12 through Mon 2024-01-15 => Fri + Mon = 2
    expect(
      businessDaysBetween('2024-01-12T00:00:00.000Z', '2024-01-15T00:00:00.000Z'),
    ).toBe(2);
  });

  it('rejects inverted ranges', () => {
    expect(() =>
      businessDaysBetween('2024-01-20T00:00:00.000Z', '2024-01-10T00:00:00.000Z'),
    ).toThrow(RangeError);
  });
});

describe('addDays', () => {
  it('adds calendar days in UTC', () => {
    const result = addDays('2024-01-31T00:00:00.000Z', 1);
    expect(result.toISOString()).toBe('2024-02-01T00:00:00.000Z');
  });
});

describe('isWithinRange', () => {
  it('checks inclusive membership', () => {
    const range = monthBoundaries('2024-06-15T00:00:00.000Z');
    expect(isWithinRange('2024-06-01T00:00:00.000Z', range)).toBe(true);
    expect(isWithinRange('2024-07-01T00:00:00.000Z', range)).toBe(false);
  });
});
