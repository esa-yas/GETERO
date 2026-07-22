import type { KpiMetric } from "@/types";

export interface SeriesPoint {
  label: string;
  value: number;
  secondary?: number;
}

export interface ChartDataset {
  key: string;
  label: string;
  color: string;
  points: SeriesPoint[];
}

export function toAreaSeries<T extends Record<string, string | number>>(
  rows: T[],
  labelKey: keyof T & string,
  valueKeys: Array<{ key: keyof T & string; label: string; color: string }>,
): ChartDataset[] {
  return valueKeys.map(({ key, label, color }) => ({
    key,
    label,
    color,
    points: rows.map((row) => ({
      label: String(row[labelKey]),
      value: Number(row[key]),
    })),
  }));
}

export function toBarSeries<T extends Record<string, string | number>>(
  rows: T[],
  labelKey: keyof T & string,
  valueKey: keyof T & string,
): SeriesPoint[] {
  return rows.map((row) => ({
    label: String(row[labelKey]),
    value: Number(row[valueKey]),
  }));
}

export function toPieSeries<T extends Record<string, string | number>>(
  rows: T[],
  nameKey: keyof T & string,
  valueKey: keyof T & string,
): Array<{ name: string; value: number }> {
  return rows.map((row) => ({
    name: String(row[nameKey]),
    value: Number(row[valueKey]),
  }));
}

export function computeDelta(current: number, previous: number): {
  delta: string;
  trend: KpiMetric["trend"];
  pct: number;
} {
  if (previous === 0) {
    return { delta: current === 0 ? "0%" : "+100%", trend: current >= 0 ? "up" : "down", pct: 100 };
  }
  const pct = ((current - previous) / Math.abs(previous)) * 100;
  const rounded = Math.abs(pct).toFixed(1);
  return {
    pct,
    delta: `${pct >= 0 ? "+" : "-"}${rounded}%`,
    trend: pct > 0.5 ? "up" : pct < -0.5 ? "down" : "flat",
  };
}

export function rollingAverage(values: number[], windowSize = 3): number[] {
  if (windowSize <= 0 || values.length === 0) return [];
  return values.map((_, index) => {
    const start = Math.max(0, index - windowSize + 1);
    const slice = values.slice(start, index + 1);
    return slice.reduce((sum, v) => sum + v, 0) / slice.length;
  });
}

export function normalizeSeries(values: number[]): number[] {
  const max = Math.max(...values, 1);
  return values.map((v) => Math.round((v / max) * 100));
}

export function mergeTimeSeries(
  primary: SeriesPoint[],
  secondary: SeriesPoint[],
): SeriesPoint[] {
  const map = new Map<string, SeriesPoint>();
  for (const point of primary) {
    map.set(point.label, { ...point });
  }
  for (const point of secondary) {
    const existing = map.get(point.label);
    if (existing) {
      existing.secondary = point.value;
    } else {
      map.set(point.label, { label: point.label, value: 0, secondary: point.value });
    }
  }
  return Array.from(map.values());
}

export function formatKpiValue(value: number, unit: "currency" | "number" | "percent" = "number"): string {
  switch (unit) {
    case "currency":
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
        notation: value >= 1_000_000 ? "compact" : "standard",
      }).format(value);
    case "percent":
      return `${Math.round(value)}%`;
    default:
      return new Intl.NumberFormat("en-US", {
        notation: value >= 10_000 ? "compact" : "standard",
      }).format(value);
  }
}

export function buildKpiFromSeries(
  label: string,
  values: number[],
  unit: "currency" | "number" | "percent" = "number",
): KpiMetric {
  const current = values.at(-1) ?? 0;
  const previous = values.at(-2) ?? current;
  const { delta, trend } = computeDelta(current, previous);
  return {
    label,
    value: formatKpiValue(current, unit),
    delta,
    trend,
  };
}

export function funnelDropOff(stages: Array<{ stage: string; value: number }>): Array<{
  stage: string;
  value: number;
  dropOffPct: number;
}> {
  return stages.map((row, index) => {
    const prev = index === 0 ? row.value : stages[index - 1]!.value;
    const dropOffPct = prev === 0 ? 0 : Math.round(((prev - row.value) / prev) * 100);
    return { ...row, dropOffPct: index === 0 ? 0 : dropOffPct };
  });
}
