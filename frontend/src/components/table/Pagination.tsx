"use client";

import React from "react";
import { Button } from "@/components/ui/Button";

export interface PaginationProps {
  page: number;
  pageSize: number;
  totalItems: number;
  itemLabel?: string;
  onPageChange: (nextPage: number) => void;
}

export function Pagination({
  page,
  pageSize,
  totalItems,
  itemLabel = "items",
  onPageChange,
}: PaginationProps) {
  if (totalItems === 0) return null;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(totalItems, page * pageSize);

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        paddingTop: "16px",
        borderTop: "1px solid var(--color-border-subtle)",
      }}
    >
      <span
        style={{
          fontSize: "var(--text-caption-size)",
          color: "var(--color-text-muted)",
        }}
      >
        Showing {start}–{end} of {totalItems} {itemLabel}
      </span>

      <div style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>

        {pages.map((p) => {
          const active = p === page;
          return (
            <button
              key={p}
              type="button"
              aria-current={active ? "page" : undefined}
              aria-label={`Page ${p}`}
              onClick={() => onPageChange(p)}
              style={{
                minWidth: "34px",
                height: "36px",
                padding: "0 8px",
                borderRadius: "var(--radius-control)",
                border: `1px solid ${
                  active ? "var(--color-accent)" : "var(--color-border-subtle)"
                }`,
                backgroundColor: active
                  ? "var(--color-accent)"
                  : "var(--color-surface)",
                color: active ? "#FFFFFF" : "var(--color-text-primary)",
                fontSize: "13px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {p}
            </button>
          );
        })}

        <Button
          variant="secondary"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
