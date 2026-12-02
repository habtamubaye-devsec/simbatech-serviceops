import React from "react";
import { Card } from "@/components/ui/Card";

export interface SettingsSectionProps {
  title: string;
  description?: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function SettingsSection({
  title,
  description,
  headerAction,
  children,
  footer,
}: SettingsSectionProps) {
  return (
    <Card padding="lg">
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: "12px",
          paddingBottom: "18px",
          borderBottom: "1px solid var(--color-border-subtle)",
        }}
      >
        <div>
          <h2
            style={{
              margin: 0,
              fontSize: "16px",
              fontWeight: 700,
              color: "var(--color-text-heading)",
            }}
          >
            {title}
          </h2>
          {description && (
            <p
              style={{
                margin: "4px 0 0",
                fontSize: "var(--text-label-size)",
                color: "var(--color-text-secondary)",
              }}
            >
              {description}
            </p>
          )}
        </div>
        {headerAction && <div>{headerAction}</div>}
      </div>

      <div style={{ paddingTop: "18px" }}>{children}</div>

      {footer && (
        <div
          style={{
            marginTop: "20px",
            paddingTop: "18px",
            borderTop: "1px solid var(--color-border-subtle)",
          }}
        >
          {footer}
        </div>
      )}
    </Card>
  );
}
