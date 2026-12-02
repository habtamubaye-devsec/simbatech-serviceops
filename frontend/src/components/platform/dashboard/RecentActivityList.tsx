import React from "react";
import Link from "next/link";
import { PLATFORM_ROUTES } from "@/constants/platform";
import type { PlatformAuditLog } from "@/types/platform";
import { formatUtcDateTime } from "@/utils/date";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/common/EmptyState";

export interface RecentActivityListProps {
  items: PlatformAuditLog[];
}

export function RecentActivityList({ items }: RecentActivityListProps) {
  return (
    <Card padding="md">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          marginBottom: "14px",
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: "15px",
            fontWeight: 700,
            color: "var(--color-text-heading)",
          }}
        >
          Recent activity
        </h2>

        <Link
          href={PLATFORM_ROUTES.AUDIT_LOGS}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            height: "32px",
            padding: "0 12px",
            borderRadius: "var(--radius-control)",
            border: "1px solid var(--color-border-subtle)",
            backgroundColor: "var(--color-surface)",
            color: "var(--color-text-primary)",
            fontSize: "12px",
            fontWeight: 600,
            textDecoration: "none",
          }}
        >
          View all
        </Link>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="No recent activity"
          description="Organization creations, edits, and status updates will appear here."
        />
      ) : (
        <div>
          {items.map((item, idx) => (
            <div
              key={item.id}
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "8px 16px",
                padding: "13px 0",
                borderTop:
                  idx === 0
                    ? "1px solid var(--color-border-subtle)"
                    : "none",
                borderBottom:
                  idx < items.length - 1
                    ? "1px solid var(--color-border-subtle)"
                    : "none",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: "var(--text-label-size)",
                    fontWeight: 600,
                    color: "var(--color-text-heading)",
                  }}
                >
                  {item.actionLabel}
                </div>
                <div
                  style={{
                    marginTop: "2px",
                    fontSize: "var(--text-caption-size)",
                    color: "var(--color-text-muted)",
                  }}
                >
                  {item.organizationName}
                </div>
              </div>

              <span
                style={{
                  fontSize: "var(--text-caption-size)",
                  color: "var(--color-text-muted)",
                  whiteSpace: "nowrap",
                }}
              >
                {formatUtcDateTime(item.timestamp)}
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
