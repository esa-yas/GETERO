import * as React from "react";
import { cn } from "./lib/cn.js";

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
}

export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, required, children, ...props }, ref) => (
    <label
      ref={ref}
      className={cn(
        "text-sm font-medium leading-none text-[#0F3D2E] peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
        className,
      )}
      {...props}
    >
      {children}
      {required ? <span className="ml-0.5 text-[#8B1E1E]" aria-hidden="true">*</span> : null}
    </label>
  ),
);
Label.displayName = "Label";
