import { describe, expect, it } from 'vitest';
import {
  computeInvoiceTotals,
  monthlyRecurringCents,
} from '../../src/modules/billing/service.js';
import { createInvoiceSchema, createPlanSchema } from '../../src/modules/billing/schemas.js';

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

describe('createPlanSchema', () => {
  it('accepts a valid plan code and defaults', () => {
    const parsed = createPlanSchema.parse({
      code: 'pro-monthly',
      name: 'Pro',
      amountCents: 4900,
    });
    expect(parsed.interval).toBe('MONTHLY');
    expect(parsed.currency).toBe('USD');
    expect(parsed.trialDays).toBe(14);
  });

  it('rejects invalid plan codes', () => {
    expect(() =>
      createPlanSchema.parse({ code: 'PRO', name: 'Pro', amountCents: 0 }),
    ).toThrow();
  });
});

describe('createInvoiceSchema', () => {
  it('requires at least one line item and bounds taxRate', () => {
    expect(() => createInvoiceSchema.parse({ lineItems: [] })).toThrow();
    expect(() =>
      createInvoiceSchema.parse({
        lineItems: [{ description: 'Seat', quantity: 1, unitCents: 1000 }],
        taxRate: 1.5,
      }),
    ).toThrow();
  });

  it('accepts a valid invoice payload', () => {
    const parsed = createInvoiceSchema.parse({
      currency: 'EUR',
      taxRate: 0.2,
      lineItems: [{ description: 'Annual license', quantity: 1, unitCents: 120000 }],
    });
    expect(parsed.currency).toBe('EUR');
    expect(parsed.lineItems).toHaveLength(1);
  });
});

describe('computeInvoiceTotals edge cases', () => {
  it('rounds fractional tax cents', () => {
    const totals = computeInvoiceTotals([{ quantity: 3, unitCents: 333 }], 0.075);
    expect(totals.subtotalCents).toBe(999);
    expect(totals.taxCents).toBe(Math.round(999 * 0.075));
    expect(totals.totalCents).toBe(totals.subtotalCents + totals.taxCents);
  });
});
