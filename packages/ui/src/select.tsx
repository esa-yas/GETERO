import * as React from "react";
import { cn } from "./lib/cn.js";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "children"> {
  options: SelectOption[];
  placeholder?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, options, placeholder, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        "flex h-10 w-full appearance-none rounded-md border border-[#C5D5CD] bg-[#F4F7F5]/60 px-3 py-2 text-sm text-[#0F3D2E]",
        "shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D2E]/30",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {placeholder ? (
        <option value="" disabled>
          {placeholder}
        </option>
      ) : null}
      {options.map((option) => (
        <option key={option.value} value={option.value} disabled={option.disabled}>
          {option.label}
        </option>
      ))}
    </select>
  ),
);
Select.displayName = "Select";

export interface SelectTriggerProps extends React.HTMLAttributes<HTMLDivElement> {
  htmlFor?: string;
}

/** Visual wrapper when composing custom select layouts. */
export function SelectTrigger({ className, children, ...props }: SelectTriggerProps): React.ReactElement {
  return (
    <div className={cn("relative", className)} {...props}>
      {children}
      <span
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#0F3D2E]/50"
        aria-hidden="true"
      >
        ▾
      </span>
    </div>
  );
}

export function SelectValue({ placeholder, value }: { placeholder?: string; value?: string }): React.ReactElement {
  return <span className="text-sm">{value || placeholder || "Select…"}</span>;
}

export function SelectContent({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>): React.ReactElement {
  return (
    <div className={cn("rounded-md border border-[#C5D5CD] bg-[#F4F7F5] p-1 shadow-md", className)} {...props}>
      {children}
    </div>
  );
}

export interface SelectItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
}

export function SelectItem({ className, selected, ...props }: SelectItemProps): React.ReactElement {
  return (
    <button
      type="button"
      role="option"
      aria-selected={selected}
      className={cn(
        "flex w-full cursor-pointer items-center rounded-sm px-2 py-1.5 text-sm outline-none",
        selected ? "bg-[#E6EEEA] text-[#0F3D2E]" : "text-[#0F3D2E]/80 hover:bg-[#E6EEEA]/60",
        className,
      )}
      {...props}
    />
  );
}
