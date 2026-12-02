"use client";

import React, { useMemo, useState } from "react";
import { useSecurityEvents } from "@/hooks/useSecurityEvents";
import type {
  DateRangeFilterValue,
  SecurityEventSeverity,
} from "@/types/platform";
import { formatUtcDateTime } from "@/utils/date";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/common/Skeleton";
import { FilterBar } from "@/components/filters/FilterBar";
import { DetailRow } from "@/components/platform/DetailRow";
import { PageHeader } from "@/components/platform/PageHeader";
import styles from "./SecurityEventsView.module.css";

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

export function SecurityEventsView() {
  const { events, loading, error, refresh } = useSecurityEvents();

  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState<
    "ALL" | SecurityEventSeverity
  >("ALL");
  const [dateRange, setDateRange] = useState<DateRangeFilterValue>("7d");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const anchorMs = useMemo(() => {
    if (events.length === 0) return 0;
    return Math.max(...events.map((e) => new Date(e.timestamp).getTime()));
  }, [events]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((item) => {
      if (severityFilter !== "ALL" && item.severity !== severityFilter) {
        return false;
      }
      if (!withinRange(item.timestamp, dateRange, anchorMs)) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.accountEmail.toLowerCase().includes(q) ||
        item.eventId.toLowerCase().includes(q)
      );
    });
  }, [events, search, severityFilter, dateRange, anchorMs]);

  const selectedEvent = useMemo(() => {
    if (filtered.length === 0) return null;
    if (selectedId) {
      const matched = filtered.find((e) => e.id === selectedId);
      if (matched) return matched;
    }
    return filtered[0];
  }, [filtered, selectedId]);

  const hasActiveFilters =
    search.trim() !== "" || severityFilter !== "ALL" || dateRange !== "7d";

  const clearFilters = () => {
    setSearch("");
    setSeverityFilter("ALL");
    setDateRange("7d");
  };

  return (
    <div>
      <PageHeader
        title="Platform security events"
        description="Review authentication and access events across the platform."
      />

      {loading && (
        <div className={styles.layout}>
          <Card padding="md">
            <Skeleton width="100%" height="40px" />
            <div style={{ marginTop: "16px" }}>
              <Skeleton width="100%" height="180px" />
            </div>
          </Card>
          <Card padding="md">
            <Skeleton width="60%" height="20px" />
            <div style={{ marginTop: "16px" }}>
              <Skeleton width="100%" height="140px" />
            </div>
          </Card>
        </div>
      )}

      {!loading && error && (
        <Card padding="md">
          <ErrorState
            message={error}
            action={
              <div>
                <Button variant="secondary" size="compact" onClick={refresh}>
                  Try again
                </Button>
              </div>
            }
          />
        </Card>
      )}

      {!loading && !error && (
        <div className={styles.layout}>
          <Card padding="md">
            <FilterBar
              searchPlaceholder="Search event or account"
              searchValue={search}
              onSearchChange={setSearch}
              filters={[
                {
                  id: "sec-severity",
                  label: "Filter by severity",
                  value: severityFilter,
                  options: [
                    { value: "ALL", label: "All severities" },
                    { value: "HIGH", label: "High" },
                    { value: "MEDIUM", label: "Medium" },
                    { value: "LOW", label: "Low" },
                  ],
                  onChange: (val) =>
                    setSeverityFilter(val as "ALL" | SecurityEventSeverity),
                },
                {
                  id: "sec-date-range",
                  label: "Filter by date range",
                  value: dateRange,
                  options: [
                    { value: "7d", label: "Last 7 days" },
                    { value: "30d", label: "Last 30 days" },
                    { value: "all", label: "All time" },
                  ],
                  onChange: (val) =>
                    setDateRange(val as DateRangeFilterValue),
                },
              ]}
              summaryText={`${filtered.length} ${
                filtered.length === 1 ? "event" : "events"
              } · All times in UTC`}
              hasActiveFilters={hasActiveFilters}
              onClearFilters={clearFilters}
            />

            {filtered.length === 0 ? (
              <EmptyState
                title="No security events found"
                description="No authentication or access events matched your current filters."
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
            ) : (
              <div
                className={styles.eventList}
                role="listbox"
                aria-label="Security events list"
              >
                {filtered.map((item) => {
                  const isSelected = selectedEvent?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => setSelectedId(item.id)}
                      className={`${styles.eventRow} ${
                        isSelected ? styles.eventRowSelected : ""
                      }`}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: "var(--text-label-size)",
                            fontWeight: 600,
                            color: "var(--color-text-heading)",
                          }}
                        >
                          {item.title}
                        </div>
                        <div
                          style={{
                            marginTop: "2px",
                            fontSize: "var(--text-caption-size)",
                            color: "var(--color-text-secondary)",
                            wordBreak: "break-word",
                          }}
                        >
                          {item.accountEmail}
                        </div>
                        <div
                          style={{
                            marginTop: "4px",
                            fontSize: "11px",
                            color: "var(--color-text-muted)",
                          }}
                        >
                          {formatUtcDateTime(item.timestamp, true)}
                        </div>
                      </div>
                      <StatusBadge status={item.severity} />
                    </button>
                  );
                })}
              </div>
            )}
          </Card>

          <Card padding="md">
            <h2
              style={{
                margin: "0 0 14px",
                fontSize: "14px",
                fontWeight: 700,
                color: "var(--color-text-heading)",
              }}
            >
              Event details
            </h2>

            {selectedEvent ? (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "16px",
                }}
              >
                <div
                  style={{
                    paddingBottom: "16px",
                    borderBottom: "1px solid var(--color-border-subtle)",
                  }}
                >
                  <StatusBadge status={selectedEvent.severity} />
                  <h3
                    style={{
                      margin: "10px 0 6px",
                      fontSize: "18px",
                      fontWeight: 700,
                      color: "var(--color-text-heading)",
                    }}
                  >
                    {selectedEvent.title}
                  </h3>
                  <p
                    style={{
                      margin: 0,
                      fontSize: "var(--text-label-size)",
                      color: "var(--color-text-secondary)",
                      lineHeight: 1.5,
                    }}
                  >
                    {selectedEvent.description}
                  </p>
                </div>

                <dl
                  style={{
                    margin: 0,
                    display: "flex",
                    flexDirection: "column",
                    gap: "14px",
                  }}
                >
                  <DetailRow
                    label="Event ID"
                    value={selectedEvent.eventId}
                  />
                  <DetailRow
                    label="Timestamp"
                    value={formatUtcDateTime(selectedEvent.timestamp, true)}
                  />
                  <DetailRow
                    label="Account"
                    value={selectedEvent.accountEmail}
                  />
                  <DetailRow
                    label="Source IP"
                    value={selectedEvent.sourceIp}
                  />
                  <DetailRow label="Outcome" value={selectedEvent.outcome} />
                </dl>
              </div>
            ) : (
              <EmptyState
                title="No event selected"
                description="Select an event from the list to inspect its details."
              />
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
