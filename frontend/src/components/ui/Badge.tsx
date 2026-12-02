import React from "react";

export interface BadgeProps {
  children: React.ReactNode;
  variant?: "neutral" | "accent" | "success" | "error";
  className?: string;
}

const VARIANT_STYLES: Record<
  NonNullable<BadgeProps["variant"]>,
  React.CSSProperties
> = {
  neutral: {
    backgroundColor: "var(--color-surface-muted)",
    color: "var(--color-text-secondary)",
    borderColor: "var(--color-border-subtle)",
  },
  accent: {
    backgroundColor: "var(--color-accent-tint)",
    color: "var(--color-accent)",
    borderColor: "var(--color-accent-border)",
  },
  success: {
    backgroundColor: "var(--color-success-bg)",
    color: "var(--color-success-text)",
    borderColor: "var(--color-success-border)",
  },
  error: {
    backgroundColor: "var(--color-error-bg)",
    color: "var(--color-error-text)",
    borderColor: "var(--color-error-border)",
  },
};

export function Badge({
  children,
  variant = "neutral",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "3px 9px",
        borderRadius: "var(--radius-control)",
        border: "1px solid",
        fontSize: "var(--text-caption-size)",
        fontWeight: 600,
        letterSpacing: "0.02em",
        lineHeight: 1.4,
        ...VARIANT_STYLES[variant],
      }}
    >
      {children}
    </span>
  );
}
