"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuditLogs } from "@/hooks/useAuditLogs";
import type {
  AuditActionType,
  DateRangeFilterValue,
  PlatformAuditLog,
} from "@/types/platform";
import { formatUtcDate, formatUtcDateTime } from "@/utils/date";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { FilterBar } from "@/components/filters/FilterBar";
import { DataTable, type DataTableColumn } from "@/components/table/DataTable";
import { DetailRow } from "@/components/platform/DetailRow";
import { PageHeader } from "@/components/platform/PageHeader";

function splitUtcTime(iso: string): string {
  const full = formatUtcDateTime(iso, true);
  return full.split(" · ")[1] ?? "";
}

function withinRange(
  timestamp: string,
  range: DateRangeFilterValue,
  anchorMs: number
): boolean {
  if (range === "all") return true;
  const ts = new Date(timestamp).getTime();
  if (Number.isNaN(ts)) return true;
  const days = range === "7d" ? 7 : 30;
  return anchorMs - ts <= days * 24 * 60 * 60 * 1000;
}

export function AuditLogsView() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") ?? "";
  const { logs, loading, error, refresh } = useAuditLogs();

  const [search, setSearch] = useState(initialSearch);
  const [actionFilter, setActionFilter] = useState<"ALL" | AuditActionType>(
    "ALL"
  );
  const [dateRange, setDateRange] = useState<DateRangeFilterValue>("7d");
  const [selectedLog, setSelectedLog] = useState<PlatformAuditLog | null>(null);

  const anchorMs = useMemo(() => {
    if (logs.length === 0) return 0;
    return Math.max(...logs.map((l) => new Date(l.timestamp).getTime()));
  }, [logs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((item) => {
      if (actionFilter !== "ALL" && item.actionType !== actionFilter) {
        return false;
      }
      if (!withinRange(item.timestamp, dateRange, anchorMs)) {
        return false;
      }
      if (!q) return true;
      return (
        item.actorName.toLowerCase().includes(q) ||
        item.organizationName.toLowerCase().includes(q) ||
        item.actionLabel.toLowerCase().includes(q) ||
        item.eventId.toLowerCase().includes(q)
      );
    });
  }, [logs, search, actionFilter, dateRange, anchorMs]);

  const hasActiveFilters =
    search.trim() !== "" || actionFilter !== "ALL" || dateRange !== "7d";

  const clearFilters = () => {
    setSearch("");
    setActionFilter("ALL");
    setDateRange("7d");
  };

  const columns: DataTableColumn<PlatformAuditLog>[] = [
    {
      key: "timestamp",
      header: "TIMESTAMP",
      render: (item) => (
        <div>
          <div style={{ fontWeight: 500, color: "var(--color-text-heading)" }}>
            {formatUtcDate(item.timestamp)}
          </div>
          <div
            style={{
              marginTop: "2px",
              fontSize: "11px",
              color: "var(--color-text-muted)",
            }}
          >
            {splitUtcTime(item.timestamp)}
          </div>
        </div>
      ),
    },
    {
      key: "event",
      header: "EVENT & ORGANIZATION",
      render: (item) => (
        <div>
          <div style={{ fontWeight: 600, color: "var(--color-text-heading)" }}>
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
      ),
    },
    {
      key: "actor",
      header: "ACTOR",
      render: (item) => (
        <span style={{ color: "var(--color-text-secondary)" }}>
          {item.actorName}
        </span>
      ),
    },
    {
      key: "eventId",
      header: "EVENT ID",
      align: "right",
      render: (item) => (
        <span
          style={{
            fontSize: "12px",
            color: "var(--color-text-muted)",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {item.eventId}
        </span>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Platform audit logs"
        description="A chronological record of platform administration activity."
      />

      <Card padding="md">
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <FilterBar
            searchPlaceholder="Search actor, organization or event"
            searchValue={search}
            onSearchChange={setSearch}
            filters={[
              {
                id: "audit-action",
                label: "Filter by event type",
                value: actionFilter,
                options: [
                  { value: "ALL", label: "All events" },
                  { value: "ORGANIZATION_CREATED", label: "Organization created" },
                  { value: "ORGANIZATION_UPDATED", label: "Organization updated" },
                  {
                    value: "ORGANIZATION_ACTIVATED",
                    label: "Organization activated",
                  },
                  {
                    value: "ORGANIZATION_DEACTIVATED",
                    label: "Organization deactivated",
                  },
                ],
                onChange: (val) =>
                  setActionFilter(val as "ALL" | AuditActionType),
              },
              {
                id: "audit-date-range",
                label: "Filter by date range",
                value: dateRange,
                options: [
                  { value: "7d", label: "Last 7 days" },
                  { value: "30d", label: "Last 30 days" },
                  { value: "all", label: "All time" },
                ],
                onChange: (val) => setDateRange(val as DateRangeFilterValue),
              },
            ]}
            summaryText={`${filtered.length} ${
              filtered.length === 1 ? "event" : "events"
            } · All times in UTC`}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={clearFilters}
          />

          <DataTable
            columns={columns}
            data={filtered}
            rowKey={(item) => item.id}
            loading={loading}
            onRowClick={(item) => setSelectedLog(item)}
            errorState={
              error ? (
                <ErrorState
                  message={error}
                  action={
                    <div>
                      <Button
                        variant="secondary"
                        size="compact"
                        onClick={refresh}
                      >
                        Try again
                      </Button>
                    </div>
                  }
                />
              ) : undefined
            }
            emptyState={
              <EmptyState
                title="No audit events found"
                description="No administrative audit events matched your current search or filter criteria."
                action={
                  hasActiveFilters ? (
                    <Button
                      variant="secondary"
                      size="compact"
                      onClick={clearFilters}
                    >
                      Clear filters
                    </Button>
                  ) : undefined
                }
              />
            }
            renderMobileCard={(item) => (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                }}
              >
                <div
                  style={{
                    fontSize: "12px",
                    color: "var(--color-text-muted)",
                  }}
                >
                  {formatUtcDateTime(item.timestamp, true)}
                </div>
                <div
                  style={{
                    fontSize: "14px",
                    fontWeight: 600,
                    color: "var(--color-text-heading)",
                  }}
                >
                  {item.actionLabel}
                </div>
                <div
                  style={{
                    fontSize: "12px",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  {item.organizationName}
                </div>
                <div
                  style={{
                    marginTop: "4px",
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "11px",
                    color: "var(--color-text-muted)",
                  }}
                >
                  <span>Actor: {item.actorName}</span>
                  <span>{item.eventId}</span>
                </div>
              </div>
            )}
            footer={
              filtered.length > 0 ? (
                <div
                  style={{
                    paddingTop: "14px",
                    borderTop: "1px solid var(--color-border-subtle)",
                    fontSize: "var(--text-caption-size)",
                    color: "var(--color-text-muted)",
                  }}
                >
                  Showing {filtered.length} matching{" "}
                  {filtered.length === 1 ? "event" : "events"}
                </div>
              ) : undefined
            }
          />
        </div>
      </Card>

      <Modal
        open={Boolean(selectedLog)}
        onClose={() => setSelectedLog(null)}
        title={selectedLog?.actionLabel ?? "Audit event details"}
        description={
          selectedLog
            ? `${selectedLog.eventId} · ${formatUtcDateTime(
                selectedLog.timestamp,
                true
              )}`
            : undefined
        }
      >
        {selectedLog && (
          <dl
            style={{
              margin: 0,
              display: "flex",
              flexDirection: "column",
              gap: "14px",
            }}
          >
            <DetailRow label="Event ID" value={selectedLog.eventId} />
            <DetailRow label="Action" value={selectedLog.actionLabel} />
            <DetailRow
              label="Affected organization"
              value={selectedLog.organizationName}
            />
            <DetailRow
              label="Administrator"
              value={`${selectedLog.actorName} (${selectedLog.actorEmail})`}
            />
            <DetailRow
              label="Timestamp"
              value={formatUtcDateTime(selectedLog.timestamp, true)}
            />
            <DetailRow label="Summary" value={selectedLog.details} />
          </dl>
        )}
      </Modal>
    </div>
  );
}
