import React from "react";

export interface AuthHeaderProps {
  icon?: React.ReactNode;
  eyebrow?: string;
  title: string;
  subtitle?: React.ReactNode;
}

export function AuthHeader({ icon, eyebrow, title, subtitle }: AuthHeaderProps) {
  return (
    <div style={{ marginBottom: "var(--space-6)" }}>
      {icon && <div style={{ marginBottom: "var(--space-4)" }}>{icon}</div>}
      {eyebrow && (
        <p
          style={{
            margin: "0 0 8px",
            fontSize: "var(--text-eyebrow-size)",
            fontWeight: 600,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "var(--color-text-muted)",
          }}
        >
          {eyebrow}
        </p>
      )}
      <h2
        style={{
          margin: 0,
          fontSize: "var(--text-heading-size)",
          fontWeight: 700,
          lineHeight: "var(--text-heading-lh)",
          letterSpacing: "-0.02em",
          color: "var(--color-text-heading)",
        }}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          style={{
            margin: "8px 0 0",
            fontSize: "var(--text-body-size)",
            lineHeight: "var(--text-body-lh)",
            color: "var(--color-text-secondary)",
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
