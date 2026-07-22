import * as React from "react";
import { cn } from "./lib/cn.js";

export interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
  decorative?: boolean;
}

export const Separator = React.forwardRef<HTMLDivElement, SeparatorProps>(
  ({ className, orientation = "horizontal", decorative = true, role, ...props }, ref) => (
    <div
      ref={ref}
      role={role ?? (decorative ? "none" : "separator")}
      aria-orientation={decorative ? undefined : orientation}
      className={cn(
        "shrink-0 bg-[#C5D5CD]",
        orientation === "horizontal" ? "h-px w-full" : "h-full w-px",
        className,
      )}
      {...props}
    />
  ),
);
Separator.displayName = "Separator";
