import React from "react";

export interface SkeletonProps {
  width?: string;
  height?: string;
  borderRadius?: string;
}

export function Skeleton({
  width = "100%",
  height = "16px",
  borderRadius = "6px",
}: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      style={{
        display: "block",
        width,
        height,
        borderRadius,
        background:
          "linear-gradient(90deg, #EEF2F6 25%, #E2E8F0 50%, #EEF2F6 75%)",
        backgroundSize: "200% 100%",
      }}
    />
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading records"
      style={{ display: "flex", flexDirection: "column", gap: "12px", padding: "16px 0" }}
    >
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          style={{
            display: "grid",
            gridTemplateColumns: "2fr 1fr 1fr 80px",
            gap: "16px",
            alignItems: "center",
            padding: "8px 0",
            borderBottom: "1px solid var(--color-border-subtle)",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <Skeleton width="65%" height="14px" />
            <Skeleton width="35%" height="11px" />
          </div>
          <Skeleton width="72px" height="22px" />
          <Skeleton width="90px" height="14px" />
          <Skeleton width="54px" height="14px" />
        </div>
      ))}
    </div>
  );
}
