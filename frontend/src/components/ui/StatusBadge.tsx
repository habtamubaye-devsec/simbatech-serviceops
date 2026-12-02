import React from "react";

export type PlatformStatusType =
  | "ACTIVE"
  | "INACTIVE"
  | "HIGH"
  | "MEDIUM"
  | "LOW";

export interface StatusBadgeProps {
  status: PlatformStatusType;
  className?: string;
}

const STATUS_META: Record<
  PlatformStatusType,
  {
    label: string;
    bg: string;
    color: string;
    border: string;
    dotColor: string;
    symbol: "dot" | "ring" | "alert" | "warn" | "info";
  }
> = {
  ACTIVE: {
    label: "Active",
    bg: "var(--color-success-bg)",
    color: "var(--color-success-text)",
    border: "var(--color-success-border)",
    dotColor: "var(--color-success)",
    symbol: "dot",
  },
  INACTIVE: {
    label: "Inactive",
    bg: "var(--color-surface-muted)",
    color: "var(--color-text-secondary)",
    border: "var(--color-border-subtle)",
    dotColor: "var(--color-text-muted)",
    symbol: "ring",
  },
  HIGH: {
    label: "High",
    bg: "var(--color-error-bg)",
    color: "var(--color-error-text)",
    border: "var(--color-error-border)",
    dotColor: "var(--color-error)",
    symbol: "alert",
  },
  MEDIUM: {
    label: "Medium",
    bg: "var(--color-warning-bg)",
    color: "var(--color-warning-text)",
    border: "var(--color-warning-border)",
    dotColor: "var(--color-warning)",
    symbol: "warn",
  },
  LOW: {
    label: "Low",
    bg: "var(--color-info-bg)",
    color: "var(--color-info-text)",
    border: "var(--color-info-border)",
    dotColor: "var(--color-info)",
    symbol: "info",
  },
};

export function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const meta = STATUS_META[status];

  return (
    <span
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "5px",
        padding: "2px 8px",
        borderRadius: "4px",
        border: `1px solid ${meta.border}`,
        backgroundColor: meta.bg,
        color: meta.color,
        fontSize: "12px",
        fontWeight: 600,
        lineHeight: 1.4,
        whiteSpace: "nowrap",
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: "6px",
          height: "6px",
          borderRadius: meta.symbol === "warn" ? "1px" : "9999px",
          backgroundColor:
            meta.symbol === "ring" ? "transparent" : meta.dotColor,
          border:
            meta.symbol === "ring" ? `1.5px solid ${meta.dotColor}` : "none",
          flexShrink: 0,
        }}
      />
      <span>{meta.label}</span>
    </span>
  );
}
