import React from "react";
import { Card } from "@/components/ui/Card";

export interface RelatedRecordsSectionProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

export function RelatedRecordsSection({
  title,
  description,
  actions,
  children,
}: RelatedRecordsSectionProps) {
  return (
    <Card padding="md">
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <div>
          <h3
            style={{
              margin: 0,
              fontSize: "15px",
              fontWeight: 700,
              color: "var(--color-text-heading)",
            }}
          >
            {title}
          </h3>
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
        {children}
        {actions && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            {actions}
          </div>
        )}
      </div>
    </Card>
  );
}
