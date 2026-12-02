import React from "react";

export interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: EmptyStateProps) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "40px 24px",
        gap: "8px",
      }}
    >
      {icon && (
        <div
          aria-hidden="true"
          style={{
            width: "40px",
            height: "40px",
            borderRadius: "var(--radius-surface)",
            backgroundColor: "var(--color-surface-muted)",
            color: "var(--color-text-muted)",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "4px",
          }}
        >
          {icon}
        </div>
      )}
      <h3
        style={{
          margin: 0,
          fontSize: "15px",
          fontWeight: 600,
          color: "var(--color-text-heading)",
        }}
      >
        {title}
      </h3>
      <p
        style={{
          margin: 0,
          maxWidth: "380px",
          fontSize: "var(--text-label-size)",
          color: "var(--color-text-secondary)",
          lineHeight: 1.5,
        }}
      >
        {description}
      </p>
      {action && <div style={{ marginTop: "12px" }}>{action}</div>}
    </div>
  );
}
