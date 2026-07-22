import * as React from "react";
import { cn } from "./lib/cn.js";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-[80px] w-full rounded-md border border-[#C5D5CD] bg-[#F4F7F5]/60 px-3 py-2 text-sm text-[#0F3D2E]",
        "shadow-sm transition-colors placeholder:text-[#0F3D2E]/50",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D2E]/30",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  ),
);
Textarea.displayName = "Textarea";
