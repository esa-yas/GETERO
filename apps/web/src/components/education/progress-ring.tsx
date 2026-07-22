"use client";

import { useId, useMemo } from "react";
import { cn } from "@/lib/utils";

export type ProgressRingVariant = "default" | "success" | "warning" | "danger" | "muted";

export interface ProgressRingProps {
  /** Progress value from 0 to 100 */
  value: number;
  /** Outer diameter in pixels */
  size?: number;
  /** Ring stroke width */
  strokeWidth?: number;
  /** Visual variant affecting ring color */
  variant?: ProgressRingVariant;
  /** Show centered percentage label */
  showLabel?: boolean;
  /** Custom label (overrides percentage) */
  label?: string;
  /** Secondary caption below the ring */
  caption?: string;
  /** Animate stroke on mount */
  animated?: boolean;
  className?: string;
}

const variantColors: Record<ProgressRingVariant, { track: string; stroke: string; label: string }> = {
  default: {
    track: "stroke-muted/30",
    stroke: "stroke-teal-500",
    label: "text-teal-400",
  },
  success: {
    track: "stroke-muted/30",
    stroke: "stroke-emerald-500",
    label: "text-emerald-400",
  },
  warning: {
    track: "stroke-muted/30",
    stroke: "stroke-amber-500",
    label: "text-amber-400",
  },
  danger: {
    track: "stroke-muted/30",
    stroke: "stroke-red-500",
    label: "text-red-400",
  },
  muted: {
    track: "stroke-muted/20",
    stroke: "stroke-muted-foreground/50",
    label: "text-muted-foreground",
  },
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function variantForValue(value: number, override?: ProgressRingVariant): ProgressRingVariant {
  if (override && override !== "default") return override;
  if (value >= 100) return "success";
  if (value >= 70) return "default";
  if (value >= 40) return "warning";
  if (value > 0) return "warning";
  return "muted";
}

export function ProgressRing({
  value,
  size = 120,
  strokeWidth = 8,
  variant,
  showLabel = true,
  label,
  caption,
  animated = true,
  className,
}: ProgressRingProps) {
  const gradientId = useId();
  const pct = clamp(value, 0, 100);
  const resolvedVariant = variantForValue(pct, variant);
  const colors = variantColors[resolvedVariant];

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  const center = size / 2;
  const displayLabel = label ?? `${Math.round(pct)}%`;

  const ariaLabel = useMemo(
    () => `Progress: ${Math.round(pct)} percent`,
    [pct],
  );

  return (
    <div
      className={cn("inline-flex flex-col items-center gap-2", className)}
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={ariaLabel}
    >
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" className={cn(colors.stroke, "[stop-color:currentColor]")} />
              <stop offset="100%" className={cn(colors.stroke, "[stop-color:currentColor] opacity-70")} />
            </linearGradient>
          </defs>
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            className={colors.track}
          />
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            stroke={`url(#${gradientId})`}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className={cn(
              colors.stroke,
              animated && "transition-[stroke-dashoffset] duration-700 ease-out",
            )}
          />
        </svg>
        {showLabel && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className={cn(
                "font-semibold tabular-nums tracking-tight",
                colors.label,
                size >= 100 ? "text-2xl" : "text-lg",
              )}
            >
              {displayLabel}
            </span>
          </div>
        )}
      </div>
      {caption && (
        <span className="max-w-[140px] text-center text-xs text-muted-foreground">{caption}</span>
      )}
    </div>
  );
}

export interface ProgressRingGroupProps {
  items: Array<{
    id: string;
    label: string;
    value: number;
    variant?: ProgressRingVariant;
    caption?: string;
  }>;
  size?: number;
  className?: string;
}

/** Render a row of progress rings for dashboards and course overviews. */
export function ProgressRingGroup({ items, size = 88, className }: ProgressRingGroupProps) {
  return (
    <div className={cn("flex flex-wrap items-start justify-center gap-6", className)}>
      {items.map((item) => (
        <div key={item.id} className="flex flex-col items-center gap-1">
          <ProgressRing
            value={item.value}
            size={size}
            strokeWidth={6}
            variant={item.variant}
            caption={item.caption}
          />
          <span className="max-w-[100px] text-center text-xs font-medium">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

export interface MiniProgressRingProps {
  value: number;
  size?: number;
  variant?: ProgressRingVariant;
  className?: string;
}

/** Compact ring for inline use in tables and list rows. */
export function MiniProgressRing({
  value,
  size = 32,
  variant,
  className,
}: MiniProgressRingProps) {
  return (
    <ProgressRing
      value={value}
      size={size}
      strokeWidth={3}
      variant={variant}
      showLabel={size >= 40}
      animated={false}
      className={className}
    />
  );
}
