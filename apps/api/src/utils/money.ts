/** Integer cents arithmetic — all amounts are whole cents to avoid float drift. */

export type Cents = number;

const CENTS_RE = /^-?\d+$/;

export function assertCents(value: Cents, label = 'amount'): asserts value is Cents {
  if (!Number.isInteger(value)) {
    throw new RangeError(`${label} must be an integer number of cents`);
  }
}

export function addCents(...amounts: Cents[]): Cents {
  return amounts.reduce((sum, amount) => {
    assertCents(amount);
    return sum + amount;
  }, 0);
}

export function subtractCents(minuend: Cents, subtrahend: Cents): Cents {
  assertCents(minuend);
  assertCents(subtrahend);
  return minuend - subtrahend;
}

export interface AllocateInput {
  key: string;
  weight: number;
}

export interface AllocateResult {
  key: string;
  cents: Cents;
}

/**
 * Split `totalCents` across weighted buckets using largest-remainder allocation
 * so the parts always sum exactly to the total.
 */
export function allocateCents(totalCents: Cents, parts: AllocateInput[]): AllocateResult[] {
  assertCents(totalCents);
  if (parts.length === 0) return [];

  const weightSum = parts.reduce((sum, part) => sum + part.weight, 0);
  if (weightSum <= 0) {
    throw new RangeError('allocateCents requires positive total weight');
  }

  const provisional = parts.map((part) => {
    const exact = (totalCents * part.weight) / weightSum;
    const floor = exact >= 0 ? Math.floor(exact) : Math.ceil(exact);
    return {
      key: part.key,
      cents: floor as Cents,
      remainder: exact - floor,
    };
  });

  let allocated = provisional.reduce((sum, row) => sum + row.cents, 0);
  let delta = totalCents - allocated;

  const order = [...provisional].sort((a, b) => Math.abs(b.remainder) - Math.abs(a.remainder));
  let index = 0;
  while (delta !== 0 && order.length > 0) {
    const step = delta > 0 ? 1 : -1;
    order[index % order.length]!.cents = (order[index % order.length]!.cents + step) as Cents;
    delta -= step;
    index += 1;
  }

  return provisional.map(({ key, cents }) => ({ key, cents }));
}

export interface FormatMoneyOptions {
  currency?: string;
  locale?: string;
  showSign?: boolean;
}

/** Format cents as a localized currency string (defaults to USD). */
export function formatMoney(cents: Cents, options: FormatMoneyOptions = {}): string {
  assertCents(cents);
  const { currency = 'USD', locale = 'en-US', showSign = false } = options;
  const amount = cents / 100;

  const formatted = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));

  if (!showSign || cents === 0) return formatted;
  return cents > 0 ? `+${formatted}` : `-${formatted}`;
}

/** Parse a decimal currency string into integer cents. */
export function parseMoney(input: string): Cents {
  const normalized = input.trim().replace(/[^0-9.-]/g, '');
  if (!normalized || normalized === '-' || normalized === '.') {
    throw new RangeError('Invalid money string');
  }
  const value = Number(normalized);
  if (!Number.isFinite(value)) {
    throw new RangeError('Invalid money string');
  }
  return Math.round(value * 100);
}

export function isValidCentsString(input: string): boolean {
  return CENTS_RE.test(input.trim());
}
