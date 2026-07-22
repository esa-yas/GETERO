import * as React from "react";
import { cn } from "./lib/cn.js";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={cn(
        "flex h-10 w-full rounded-md border border-[#C5D5CD] bg-[#F4F7F5]/60 px-3 py-2 text-sm text-[#0F3D2E]",
        "shadow-sm transition-colors placeholder:text-[#0F3D2E]/50",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D2E]/30",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "file:border-0 file:bg-transparent file:text-sm file:font-medium",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";
