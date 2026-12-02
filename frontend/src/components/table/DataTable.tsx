"use client";

import React from "react";
import { TableSkeleton } from "@/components/common/Skeleton";
import styles from "./DataTable.module.css";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: "left" | "right";
  sortable?: boolean;
  render: (row: T) => React.ReactNode;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  errorState?: React.ReactNode;
  emptyState?: React.ReactNode;
  sortKey?: string;
  sortDirection?: "asc" | "desc";
  onSortChange?: (key: string) => void;
  selectedKey?: string;
  onRowClick?: (row: T) => void;
  renderMobileCard?: (row: T) => React.ReactNode;
  footer?: React.ReactNode;
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  loading = false,
  errorState,
  emptyState,
  sortKey,
  sortDirection,
  onSortChange,
  selectedKey,
  onRowClick,
  renderMobileCard,
  footer,
}: DataTableProps<T>) {
  if (loading) {
    return <TableSkeleton rows={5} />;
  }

  if (errorState) {
    return <div>{errorState}</div>;
  }

  if (data.length === 0) {
    return <div>{emptyState}</div>;
  }

  return (
    <div>
      {/* Desktop & Tablet Table */}
      <div className={styles.desktopTableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              {columns.map((col) => {
                const isSorted = sortKey === col.key;
                const alignClass =
                  col.align === "right" ? styles.alignRight : "";
                return (
                  <th
                    key={col.key}
                    scope="col"
                    className={`${styles.th} ${alignClass}`}
                  >
                    {col.sortable && onSortChange ? (
                      <button
                        type="button"
                        onClick={() => onSortChange(col.key)}
                        className={styles.sortButton}
                        aria-label={`Sort by ${col.header}`}
                      >
                        <span>{col.header}</span>
                        <span aria-hidden="true">
                          {isSorted ? (sortDirection === "asc" ? "↑" : "↓") : "↕"}
                        </span>
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {data.map((row) => {
              const key = rowKey(row);
              const isSelected = selectedKey === key;
              return (
                <tr
                  key={key}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={[
                    styles.tr,
                    onRowClick ? styles.trClickable : "",
                    isSelected ? styles.trSelected : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`${styles.td} ${
                        col.align === "right" ? styles.alignRight : ""
                      }`}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className={styles.mobileList}>
        {data.map((row) => {
          const key = rowKey(row);
          const isSelected = selectedKey === key;
          return (
            <div
              key={key}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={`${styles.mobileCard} ${
                isSelected ? styles.mobileCardSelected : ""
              }`}
              style={{ cursor: onRowClick ? "pointer" : "default" }}
            >
              {renderMobileCard ? (
                renderMobileCard(row)
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {columns.map((col) => (
                    <div
                      key={col.key}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: "12px",
                        fontSize: "13px",
                      }}
                    >
                      <span style={{ color: "var(--color-text-muted)" }}>
                        {col.header}
                      </span>
                      <span>{col.render(row)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {footer && <div style={{ marginTop: "8px" }}>{footer}</div>}
    </div>
  );
}
