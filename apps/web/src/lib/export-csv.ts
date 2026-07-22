/**
 * Client-side CSV export utilities for tables and report data.
 */

export interface CsvColumn<T> {
  key: keyof T | string;
  header: string;
  format?: (value: unknown, row: T) => string;
}

export interface CsvExportOptions {
  filename?: string;
  includeBom?: boolean;
  delimiter?: string;
  lineEnding?: string;
}

function escapeCell(value: unknown, delimiter: string): string {
  if (value == null) return "";
  const s = String(value);
  if (/[",\n\r]/.test(s) || s.includes(delimiter)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function rowsToCsv<T extends Record<string, unknown>>(
  rows: T[],
  columns: CsvColumn<T>[],
  options: CsvExportOptions = {},
): string {
  const delimiter = options.delimiter ?? ",";
  const lineEnding = options.lineEnding ?? "\n";
  const header = columns.map((c) => escapeCell(c.header, delimiter)).join(delimiter);
  const body = rows
    .map((row) =>
      columns
        .map((col) => {
          const raw = typeof col.key === "string" ? row[col.key] : row[col.key as keyof T];
          const formatted = col.format ? col.format(raw, row) : raw;
          return escapeCell(formatted, delimiter);
        })
        .join(delimiter),
    )
    .join(lineEnding);
  const bom = options.includeBom !== false ? "\uFEFF" : "";
  return `${bom}${header}${lineEnding}${body}`;
}

export function downloadCsv(content: string, filename = "export.csv"): void {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportTableToCsv<T extends Record<string, unknown>>(
  rows: T[],
  columns: CsvColumn<T>[],
  filename?: string,
): void {
  const csv = rowsToCsv(rows, columns);
  downloadCsv(csv, filename ?? `export_${Date.now()}.csv`);
}

export function parseCsv(text: string, delimiter = ","): string[][] {
  const rows: string[][] = [];
  let current: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      current.push(cell);
      cell = "";
    } else if (ch === "\n" || (ch === "\r" && next === "\n")) {
      current.push(cell);
      rows.push(current);
      current = [];
      cell = "";
      if (ch === "\r") i++;
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || current.length > 0) {
    current.push(cell);
    rows.push(current);
  }

  return rows;
}

export function csvToObjects<T extends Record<string, string>>(
  text: string,
  options: { delimiter?: string; headerRow?: number } = {},
): T[] {
  const rows = parseCsv(text, options.delimiter);
  const headerIdx = options.headerRow ?? 0;
  const headers = rows[headerIdx];
  if (!headers) return [];

  return rows.slice(headerIdx + 1).map((row) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => {
      obj[h.trim()] = row[i] ?? "";
    });
    return obj as T;
  });
}

export function formatCurrencyForCsv(value: unknown): string {
  const n = Number(value);
  if (Number.isNaN(n)) return "";
  return n.toFixed(2);
}

export function formatDateForCsv(value: unknown): string {
  if (!value) return "";
  const d = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export function formatBooleanForCsv(value: unknown): string {
  return value ? "Yes" : "No";
}

export function chunkRowsForExport<T>(rows: T[], chunkSize = 5000): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < rows.length; i += chunkSize) {
    chunks.push(rows.slice(i, i + chunkSize));
  }
  return chunks;
}

export async function exportLargeDataset<T extends Record<string, unknown>>(
  fetchPage: (page: number) => Promise<T[]>,
  columns: CsvColumn<T>[],
  options: CsvExportOptions & { maxPages?: number } = {},
): Promise<string> {
  const allRows: T[] = [];
  const maxPages = options.maxPages ?? 100;
  for (let page = 1; page <= maxPages; page++) {
    const batch = await fetchPage(page);
    if (batch.length === 0) break;
    allRows.push(...batch);
    if (batch.length < 100) break;
  }
  return rowsToCsv(allRows, columns, options);
}
