import React from "react";

export interface CardProps {
  children: React.ReactNode;
  padding?: "none" | "sm" | "md" | "lg";
  className?: string;
  style?: React.CSSProperties;
}

const PAD_MAP: Record<NonNullable<CardProps["padding"]>, string> = {
  none: "0",
  sm: "16px",
  md: "24px",
  lg: "28px",
};

export function Card({
  children,
  padding = "md",
  className = "",
  style,
}: CardProps) {
  return (
    <div
      className={className}
      style={{
        backgroundColor: "var(--color-surface)",
        border: "1px solid var(--color-border-subtle)",
        borderRadius: "var(--radius-surface)",
        padding: PAD_MAP[padding],
        ...style,
      }}
    >
      {children}
    </div>
  );
}
