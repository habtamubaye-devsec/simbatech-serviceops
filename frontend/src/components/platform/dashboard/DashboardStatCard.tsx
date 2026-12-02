import React from "react";
import { Card } from "@/components/ui/Card";

export interface DashboardStatCardProps {
  label: string;
  value: number | string;
  caption: string;
}

export function DashboardStatCard({
  label,
  value,
  caption,
}: DashboardStatCardProps) {
  return (
    <Card padding="md">
      <div
        style={{
          fontSize: "var(--text-label-size)",
          fontWeight: 500,
          color: "var(--color-text-secondary)",
        }}
      >
        {label}
      </div>
      <div
        style={{
          marginTop: "10px",
          fontSize: "32px",
          fontWeight: 700,
          lineHeight: 1.15,
          letterSpacing: "-0.025em",
          color: "var(--color-text-heading)",
        }}
      >
        {value}
      </div>
      <div
        style={{
          marginTop: "8px",
          fontSize: "var(--text-caption-size)",
          color: "var(--color-text-muted)",
        }}
      >
        {caption}
      </div>
    </Card>
  );
}
