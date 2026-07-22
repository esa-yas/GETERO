export type DateInput = Date | string | number;

export interface DateRange {
  start: Date;
  end: Date;
}

export interface PeriodBoundaryOptions {
  /** IANA timezone identifier; defaults to UTC. */
  timezone?: string;
}

function toDate(value: DateInput): Date {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError('Invalid date input');
  }
  return date;
}

function utcMidnight(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

/** Inclusive calendar-day boundaries for the month containing `value`. */
export function monthBoundaries(value: DateInput, _options: PeriodBoundaryOptions = {}): DateRange {
  const date = toDate(value);
  const start = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
  const end = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0, 23, 59, 59, 999));
  return { start, end };
}

/** Inclusive calendar-day boundaries for the quarter containing `value`. */
export function quarterBoundaries(value: DateInput, _options: PeriodBoundaryOptions = {}): DateRange {
  const date = toDate(value);
  const quarter = Math.floor(date.getUTCMonth() / 3);
  const startMonth = quarter * 3;
  const start = new Date(Date.UTC(date.getUTCFullYear(), startMonth, 1));
  const end = new Date(Date.UTC(date.getUTCFullYear(), startMonth + 3, 0, 23, 59, 59, 999));
  return { start, end };
}

/** Inclusive calendar-day boundaries for the ISO week (Monday start) containing `value`. */
export function weekBoundaries(value: DateInput, _options: PeriodBoundaryOptions = {}): DateRange {
  const date = utcMidnight(toDate(value));
  const day = date.getUTCDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const start = new Date(date);
  start.setUTCDate(start.getUTCDate() + diffToMonday);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 6);
  end.setUTCHours(23, 59, 59, 999);
  return { start, end };
}

export interface OverlapOptions {
  /** Treat touching endpoints as overlapping when true. */
  inclusive?: boolean;
}

/** Return true when two ranges overlap in time. */
export function rangesOverlap(a: DateRange, b: DateRange, options: OverlapOptions = {}): boolean {
  const { inclusive = false } = options;
  if (inclusive) {
    return a.start <= b.end && b.start <= a.end;
  }
  return a.start < b.end && b.start < a.end;
}

/** Count business days (Mon–Fri) between two dates, inclusive of start/end when they fall on weekdays. */
export function businessDaysBetween(start: DateInput, end: DateInput): number {
  const from = utcMidnight(toDate(start));
  const to = utcMidnight(toDate(end));
  if (to < from) {
    throw new RangeError('end must be on or after start');
  }

  let count = 0;
  const cursor = new Date(from);
  while (cursor <= to) {
    const day = cursor.getUTCDay();
    if (day !== 0 && day !== 6) count += 1;
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return count;
}

/** Add `days` calendar days to a date (UTC-safe midnight math). */
export function addDays(value: DateInput, days: number): Date {
  const date = utcMidnight(toDate(value));
  date.setUTCDate(date.getUTCDate() + days);
  return date;
}

/** Return true when `value` falls within `range` (inclusive). */
export function isWithinRange(value: DateInput, range: DateRange): boolean {
  const date = toDate(value);
  return date >= range.start && date <= range.end;
}
