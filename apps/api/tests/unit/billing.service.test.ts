import { describe, expect, it } from 'vitest';
import {
  computeInvoiceTotals,
  monthlyRecurringCents,
} from '../../src/modules/billing/service.js';

describe('computeInvoiceTotals', () => {
  it('sums line items without tax', () => {
    const totals = computeInvoiceTotals(
      [
        { quantity: 2, unitCents: 5000 },
        { quantity: 1, unitCents: 1500 },
      ],
      0,
    );
    expect(totals.subtotalCents).toBe(11500);
    expect(totals.taxCents).toBe(0);
    expect(totals.totalCents).toBe(11500);
  });

  it('applies tax and rounds to nearest cent', () => {
    const totals = computeInvoiceTotals([{ quantity: 1, unitCents: 9999 }], 0.0825);
    expect(totals.subtotalCents).toBe(9999);
    expect(totals.taxCents).toBe(Math.round(9999 * 0.0825));
    expect(totals.totalCents).toBe(9999 + totals.taxCents);
  });

  it('handles empty line items', () => {
    const totals = computeInvoiceTotals([], 0.2);
    expect(totals).toEqual({ subtotalCents: 0, taxCents: 0, totalCents: 0 });
  });
});

describe('monthlyRecurringCents', () => {
  it('passes through monthly amounts', () => {
    expect(monthlyRecurringCents(5000, 'MONTHLY', 3)).toBe(15000);
  });

  it('normalizes yearly to monthly', () => {
    expect(monthlyRecurringCents(120000, 'YEARLY', 1)).toBe(10000);
  });

  it('normalizes quarterly to monthly', () => {
    expect(monthlyRecurringCents(30000, 'QUARTERLY', 2)).toBe(20000);
  });
});
