import React from "react";

export interface IconBadgeProps {
  children: React.ReactNode;
  variant?: "accent" | "success" | "error";
}

const STYLES: Record<
  NonNullable<IconBadgeProps["variant"]>,
  React.CSSProperties
> = {
  accent: {
    backgroundColor: "var(--color-accent-tint)",
    color: "var(--color-accent)",
    borderColor: "var(--color-accent-border)",
  },
  success: {
    backgroundColor: "var(--color-success-bg)",
    color: "var(--color-success)",
    borderColor: "var(--color-success-border)",
  },
  error: {
    backgroundColor: "var(--color-error-bg)",
    color: "var(--color-error)",
    borderColor: "var(--color-error-border)",
  },
};

export function IconBadge({ children, variant = "accent" }: IconBadgeProps) {
  return (
    <div
      aria-hidden="true"
      style={{
        width: "40px",
        height: "40px",
        borderRadius: "var(--radius-surface)",
        border: "1px solid",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        ...STYLES[variant],
      }}
    >
      {children}
    </div>
  );
}
