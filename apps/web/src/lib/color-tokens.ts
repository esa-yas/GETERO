/**
 * Design system color tokens for Getero web app.
 * Maps semantic roles to Tailwind-compatible HSL values.
 */

export type ColorRole =
  | "primary"
  | "secondary"
  | "accent"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "muted"
  | "surface"
  | "border";

export type ColorShade = 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950;

export interface ColorToken {
  role: ColorRole;
  shade: ColorShade;
  hsl: string;
  hex: string;
  cssVar: string;
}

const hsl = (h: number, s: number, l: number) => `hsl(${h} ${s}% ${l}%)`;

/** Brand teal palette — primary interactive color. */
export const tealPalette: Record<ColorShade, ColorToken> = {
  50: { role: "primary", shade: 50, hsl: hsl(166, 76, 97), hex: "#f0fdfa", cssVar: "--color-teal-50" },
  100: { role: "primary", shade: 100, hsl: hsl(167, 85, 89), hex: "#ccfbf1", cssVar: "--color-teal-100" },
  200: { role: "primary", shade: 200, hsl: hsl(168, 84, 78), hex: "#99f6e4", cssVar: "--color-teal-200" },
  300: { role: "primary", shade: 300, hsl: hsl(171, 77, 64), hex: "#5eead4", cssVar: "--color-teal-300" },
  400: { role: "primary", shade: 400, hsl: hsl(172, 66, 50), hex: "#2dd4bf", cssVar: "--color-teal-400" },
  500: { role: "primary", shade: 500, hsl: hsl(173, 80, 40), hex: "#14b8a6", cssVar: "--color-teal-500" },
  600: { role: "primary", shade: 600, hsl: hsl(175, 84, 32), hex: "#0d9488", cssVar: "--color-teal-600" },
  700: { role: "primary", shade: 700, hsl: hsl(175, 77, 26), hex: "#0f766e", cssVar: "--color-teal-700" },
  800: { role: "primary", shade: 800, hsl: hsl(176, 69, 22), hex: "#115e59", cssVar: "--color-teal-800" },
  900: { role: "primary", shade: 900, hsl: hsl(176, 61, 19), hex: "#134e4a", cssVar: "--color-teal-900" },
  950: { role: "primary", shade: 950, hsl: hsl(179, 84, 10), hex: "#042f2e", cssVar: "--color-teal-950" },
};

export const semanticColors: Record<ColorRole, ColorToken> = {
  primary: tealPalette[600],
  secondary: { role: "secondary", shade: 600, hsl: hsl(215, 16, 47), hex: "#64748b", cssVar: "--color-secondary" },
  accent: tealPalette[400],
  success: { role: "success", shade: 600, hsl: hsl(142, 71, 45), hex: "#16a34a", cssVar: "--color-success" },
  warning: { role: "warning", shade: 500, hsl: hsl(38, 92, 50), hex: "#f59e0b", cssVar: "--color-warning" },
  danger: { role: "danger", shade: 600, hsl: hsl(0, 72, 51), hex: "#dc2626", cssVar: "--color-danger" },
  info: { role: "info", shade: 500, hsl: hsl(199, 89, 48), hex: "#0ea5e9", cssVar: "--color-info" },
  muted: { role: "muted", shade: 400, hsl: hsl(215, 16, 65), hex: "#94a3b8", cssVar: "--color-muted" },
  surface: { role: "surface", shade: 950, hsl: hsl(222, 47, 6), hex: "#0a0f1a", cssVar: "--color-surface" },
  border: { role: "border", shade: 800, hsl: hsl(217, 19, 20), hex: "#1e293b", cssVar: "--color-border" },
};

export const chartColors = [
  tealPalette[500].hex,
  "#6366f1",
  "#f59e0b",
  "#ec4899",
  "#8b5cf6",
  "#10b981",
  "#f97316",
  "#06b6d4",
];

export const statusColors: Record<string, string> = {
  ACTIVE: semanticColors.success.hex,
  INACTIVE: semanticColors.muted.hex,
  PENDING: semanticColors.warning.hex,
  COMPLETED: semanticColors.success.hex,
  CANCELLED: semanticColors.danger.hex,
  ON_HOLD: semanticColors.warning.hex,
  OPEN: semanticColors.info.hex,
  WON: semanticColors.success.hex,
  LOST: semanticColors.danger.hex,
  DRAFT: semanticColors.muted.hex,
  PUBLISHED: semanticColors.success.hex,
  ARCHIVED: semanticColors.secondary.hex,
};

export function getStatusColor(status: string): string {
  return statusColors[status.toUpperCase()] ?? semanticColors.muted.hex;
}

export function getChartColor(index: number): string {
  return chartColors[index % chartColors.length]!;
}

export function tokenToCssVar(token: ColorToken): string {
  return `var(${token.cssVar}, ${token.hex})`;
}

export function generateCssVariables(): string {
  const lines: string[] = [":root {"];
  for (const token of Object.values(tealPalette)) {
    lines.push(`  ${token.cssVar}: ${token.hex};`);
  }
  for (const token of Object.values(semanticColors)) {
    lines.push(`  ${token.cssVar}: ${token.hex};`);
  }
  lines.push("}");
  return lines.join("\n");
}

export interface ContrastResult {
  ratio: number;
  passesAA: boolean;
  passesAAA: boolean;
}

function luminance(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrastRatio(foreground: string, background: string): ContrastResult {
  const l1 = luminance(foreground);
  const l2 = luminance(background);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  const ratio = (lighter + 0.05) / (darker + 0.05);
  return { ratio, passesAA: ratio >= 4.5, passesAAA: ratio >= 7 };
}

export const darkThemeTokens = {
  background: semanticColors.surface.hex,
  foreground: "#f8fafc",
  card: "#111827",
  cardForeground: "#f1f5f9",
  popover: "#1e293b",
  popoverForeground: "#f1f5f9",
  primary: tealPalette[500].hex,
  primaryForeground: "#042f2e",
  secondary: "#334155",
  secondaryForeground: "#f1f5f9",
  muted: "#1e293b",
  mutedForeground: "#94a3b8",
  accent: tealPalette[900].hex,
  accentForeground: tealPalette[100].hex,
  destructive: semanticColors.danger.hex,
  destructiveForeground: "#fef2f2",
  border: semanticColors.border.hex,
  input: "#1e293b",
  ring: tealPalette[500].hex,
};

export const lightThemeTokens = {
  background: "#ffffff",
  foreground: "#0f172a",
  card: "#ffffff",
  cardForeground: "#0f172a",
  popover: "#ffffff",
  popoverForeground: "#0f172a",
  primary: tealPalette[600].hex,
  primaryForeground: "#ffffff",
  secondary: "#f1f5f9",
  secondaryForeground: "#0f172a",
  muted: "#f1f5f9",
  mutedForeground: "#64748b",
  accent: tealPalette[100].hex,
  accentForeground: tealPalette[900].hex,
  destructive: semanticColors.danger.hex,
  destructiveForeground: "#ffffff",
  border: "#e2e8f0",
  input: "#e2e8f0",
  ring: tealPalette[600].hex,
};

export type ThemeTokens = typeof darkThemeTokens;

export function getThemeTokens(mode: "light" | "dark"): ThemeTokens {
  return mode === "dark" ? darkThemeTokens : lightThemeTokens;
}
