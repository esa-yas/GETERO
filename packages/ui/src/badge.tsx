import * as React from "react";
import { cn } from "./lib/cn.js";

export type BadgeVariant = "default" | "secondary" | "outline" | "success" | "warning" | "danger";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: BadgeVariant;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: "border-transparent bg-[#0F3D2E]/15 text-[#0F3D2E]",
  secondary: "border-transparent bg-[#E6EEEA] text-[#0F3D2E]",
  outline: "border-[#C5D5CD] text-[#0F3D2E]",
  success: "border-transparent bg-emerald-500/15 text-emerald-800",
  warning: "border-transparent bg-amber-500/15 text-amber-800",
  danger: "border-transparent bg-[#8B1E1E]/15 text-[#8B1E1E]",
};

export function Badge({ className, variant = "default", ...props }: BadgeProps): React.ReactElement {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium transition-colors",
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
}
