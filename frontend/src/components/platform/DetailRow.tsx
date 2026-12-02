import React from "react";

export interface DetailRowProps {
  label: string;
  value: React.ReactNode;
}

export function DetailRow({ label, value }: DetailRowProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
      <dt
        style={{
          fontSize: "var(--text-caption-size)",
          fontWeight: 500,
          color: "var(--color-text-muted)",
        }}
      >
        {label}
      </dt>
      <dd
        style={{
          margin: 0,
          fontSize: "var(--text-label-size)",
          fontWeight: 500,
          color: "var(--color-text-heading)",
          wordBreak: "break-word",
        }}
      >
        {value}
      </dd>
    </div>
  );
}
