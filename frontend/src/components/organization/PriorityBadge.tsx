import React from "react";
import type { PriorityTone } from "@/types/organization";

export interface PriorityBadgeProps {
  tone: PriorityTone;
  label: string;
}

const TONE_COLOR: Record<PriorityTone, string> = {
  high: "var(--color-error)",
  normal: "var(--color-accent)",
  low: "#64748B",
};

export function PriorityBadge({ tone, label }: PriorityBadgeProps) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "8px",
        fontSize: "var(--text-label-size)",
        fontWeight: 600,
        color: "var(--color-text-heading)",
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: "12px",
          height: "12px",
          borderRadius: "3px",
          backgroundColor: TONE_COLOR[tone],
          flexShrink: 0,
        }}
      />
      <span>{label}</span>
    </span>
  );
}
