import * as React from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const variantStyles: Record<ButtonVariant, React.CSSProperties> = {
  primary: {
    background: "#0F3D2E",
    color: "#F4F7F5",
    border: "1px solid #0F3D2E",
  },
  secondary: {
    background: "#E6EEEA",
    color: "#0F3D2E",
    border: "1px solid #C5D5CD",
  },
  ghost: {
    background: "transparent",
    color: "#0F3D2E",
    border: "1px solid transparent",
  },
  danger: {
    background: "#8B1E1E",
    color: "#FFF8F8",
    border: "1px solid #8B1E1E",
  },
};

const sizeStyles: Record<ButtonSize, React.CSSProperties> = {
  sm: { padding: "6px 10px", fontSize: 13 },
  md: { padding: "8px 14px", fontSize: 14 },
  lg: { padding: "12px 18px", fontSize: 16 },
};

/**
 * Minimal shared Button stub for Getero packages.
 * Web app may re-export or wrap with design-system styles.
 */
export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  style,
  children,
  ...rest
}: ButtonProps): React.ReactElement {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      style={{
        borderRadius: 8,
        fontWeight: 600,
        cursor: disabled || loading ? "not-allowed" : "pointer",
        opacity: disabled || loading ? 0.65 : 1,
        ...variantStyles[variant],
        ...sizeStyles[size],
        ...style,
      }}
      {...rest}
    >
      {loading ? "Loading…" : children}
    </button>
  );
}

export { Button as GeteroButton };
