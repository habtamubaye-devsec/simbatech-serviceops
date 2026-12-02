"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ORGANIZATIONS_PAGE_SIZE,
  PLATFORM_ROUTES,
} from "@/constants/platform";
import { useOrganizations } from "@/hooks/useOrganizations";
import type { OrganizationStatus, PlatformOrganization } from "@/types/platform";
import { formatUtcDate } from "@/utils/date";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { FilterBar } from "@/components/filters/FilterBar";
import { DataTable, type DataTableColumn } from "@/components/table/DataTable";
import { Pagination } from "@/components/table/Pagination";
import { PageHeader } from "@/components/platform/PageHeader";

type SortKey = "name" | "status" | "createdAt";

export function OrganizationsListView() {
  const { organizations, loading, error, refresh } = useOrganizations();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | OrganizationStatus>(
    "ALL"
  );
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return organizations.filter((org) => {
      if (statusFilter !== "ALL" && org.status !== statusFilter) return false;
      if (!q) return true;
      return (
        org.name.toLowerCase().includes(q) ||
        org.code.toLowerCase().includes(q)
      );
    });
  }, [organizations, search, statusFilter]);

  const sorted = useMemo(() => {
    const copy = [...filtered];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "name") {
        cmp = a.name.localeCompare(b.name);
      } else if (sortKey === "status") {
        cmp = a.status.localeCompare(b.status);
      } else {
        cmp = a.code.localeCompare(b.code);
      }
      return sortDirection === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [filtered, sortKey, sortDirection]);

  const totalPages = Math.max(
    1,
    Math.ceil(sorted.length / ORGANIZATIONS_PAGE_SIZE)
  );
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => {
    const start = (safePage - 1) * ORGANIZATIONS_PAGE_SIZE;
    return sorted.slice(start, start + ORGANIZATIONS_PAGE_SIZE);
  }, [sorted, safePage]);

  const handleSort = (key: string) => {
    const typedKey = key as SortKey;
    if (sortKey === typedKey) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(typedKey);
      setSortDirection(typedKey === "createdAt" ? "desc" : "asc");
    }
    setPage(1);
  };

  const hasActiveFilters = search.trim() !== "" || statusFilter !== "ALL";

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setPage(1);
  };

  const columns: DataTableColumn<PlatformOrganization>[] = [
    {
      key: "name",
      header: "ORGANIZATION",
      sortable: true,
      render: (org) => (
        <div>
          <div style={{ fontWeight: 600, color: "var(--color-text-heading)" }}>
            {org.name}
          </div>
          <div
            style={{
              marginTop: "2px",
              fontSize: "var(--text-caption-size)",
              color: "var(--color-text-muted)",
            }}
          >
            {org.code}
          </div>
        </div>
      ),
    },
    {
      key: "status",
      header: "STATUS",
      sortable: true,
      render: (org) => <StatusBadge status={org.status} />,
    },
    {
      key: "createdAt",
      header: "CREATED",
      sortable: true,
      render: (org) => (
        <span style={{ color: "var(--color-text-secondary)" }}>
          {formatUtcDate(org.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (org) => (
        <Link
          href={PLATFORM_ROUTES.ORGANIZATION_DETAILS(org.id)}
          style={{
            fontSize: "var(--text-label-size)",
            fontWeight: 600,
            color: "var(--color-accent)",
            whiteSpace: "nowrap",
          }}
        >
          View →
        </Link>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Organizations"
        description="Manage the organizations using Simbatech ServiceOps."
        action={
          <Link
            href={PLATFORM_ROUTES.CREATE_ORGANIZATION}
            style={{ textDecoration: "none" }}
          >
            <Button variant="primary" size="compact">
              Create organization
            </Button>
          </Link>
        }
      />

      <Card padding="md">
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <FilterBar
            searchLabel="Search organizations"
            searchPlaceholder="Search name or organization ID"
            searchValue={search}
            onSearchChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            filters={[
              {
                id: "org-status",
                label: "Filter by status",
                value: statusFilter,
                options: [
                  { value: "ALL", label: "All statuses" },
                  { value: "ACTIVE", label: "Active" },
                  { value: "INACTIVE", label: "Inactive" },
                ],
                onChange: (val) => {
                  setStatusFilter(val as "ALL" | OrganizationStatus);
                  setPage(1);
                },
              },
            ]}
            summaryText={`${sorted.length} ${
              sorted.length === 1 ? "organization" : "organizations"
            }`}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={clearFilters}
          />

          <DataTable
            columns={columns}
            data={paged}
            rowKey={(org) => org.id}
            loading={loading}
            sortKey={sortKey}
            sortDirection={sortDirection}
            onSortChange={handleSort}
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
                title="No organizations found"
                description={
                  hasActiveFilters
                    ? "Try adjusting your search query or clearing the status filter."
                    : "Create your first customer organization to get started."
                }
                action={
                  hasActiveFilters ? (
                    <Button
                      variant="secondary"
                      size="compact"
                      onClick={clearFilters}
                    >
                      Clear filters
                    </Button>
                  ) : (
                    <Link
                      href={PLATFORM_ROUTES.CREATE_ORGANIZATION}
                      style={{ textDecoration: "none" }}
                    >
                      <Button variant="primary" size="compact">
                        Create organization
                      </Button>
                    </Link>
                  )
                }
              />
            }
            renderMobileCard={(org) => (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: "12px",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "var(--color-text-heading)",
                      }}
                    >
                      {org.name}
                    </div>
                    <div
                      style={{
                        marginTop: "2px",
                        fontSize: "12px",
                        color: "var(--color-text-muted)",
                      }}
                    >
                      {org.code}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <StatusBadge status={org.status} />
                  <span
                    style={{
                      fontSize: "12px",
                      color: "var(--color-text-muted)",
                    }}
                  >
                    {formatUtcDate(org.createdAt)}
                  </span>
                </div>

                <Link
                  href={PLATFORM_ROUTES.ORGANIZATION_DETAILS(org.id)}
                  style={{ textDecoration: "none", width: "100%" }}
                >
                  <Button variant="secondary" size="compact" fullWidth>
                    View organization
                  </Button>
                </Link>
              </div>
            )}
            footer={
              <Pagination
                page={safePage}
                pageSize={ORGANIZATIONS_PAGE_SIZE}
                totalItems={sorted.length}
                itemLabel="organizations"
                onPageChange={setPage}
              />
            }
          />
        </div>
      </Card>
    </div>
  );
}
