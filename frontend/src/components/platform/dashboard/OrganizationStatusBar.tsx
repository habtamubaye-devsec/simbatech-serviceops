import React from "react";
import { Card } from "@/components/ui/Card";

export interface OrganizationStatusBarProps {
  activeCount: number;
  inactiveCount: number;
  activePercentage: number;
}

export function OrganizationStatusBar({
  activeCount,
  inactiveCount,
  activePercentage,
}: OrganizationStatusBarProps) {
  return (
    <Card padding="md">
      <h2
        style={{
          margin: "0 0 16px",
          fontSize: "15px",
          fontWeight: 700,
          color: "var(--color-text-heading)",
        }}
      >
        Organization status
      </h2>

      <div
        role="img"
        aria-label={`${activeCount} active organizations and ${inactiveCount} inactive organizations`}
        style={{
          width: "100%",
          height: "10px",
          borderRadius: "9999px",
          backgroundColor: "var(--color-surface-disabled)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${Math.min(100, Math.max(0, activePercentage))}%`,
            height: "100%",
            backgroundColor: "var(--color-success)",
            borderRadius: "9999px",
            transition: "width var(--transition-normal)",
          }}
        />
      </div>

      <div
        style={{
          marginTop: "12px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: "var(--text-caption-size)",
          fontWeight: 600,
        }}
      >
        <span style={{ color: "var(--color-success-text)" }}>
          Active · {activeCount}
        </span>
        <span style={{ color: "var(--color-text-muted)" }}>
          Inactive · {inactiveCount}
        </span>
      </div>
    </Card>
  );
}
