"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CUSTOMER_MESSAGES,
  CUSTOMER_ROUTES,
  CUSTOMERS_PAGE_SIZE,
} from "@/constants/customer";
import { useCustomers } from "@/hooks/useCustomers";
import { useOrganizationContext } from "@/hooks/useOrganizationContext";
import type { CustomerRecord, CustomerStatus } from "@/types/customer";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { FilterBar } from "@/components/filters/FilterBar";
import { DataTable, type DataTableColumn } from "@/components/table/DataTable";
import { Pagination } from "@/components/table/Pagination";
import { RowActionMenu } from "@/components/table/RowActionMenu";
import { PageHeader } from "@/components/platform/PageHeader";

type SortMode = "name-asc" | "name-desc" | "newest";

export function CustomersListView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { organizationId, permissions } = useOrganizationContext();
  const { customers, loading, error, refresh } = useCustomers(organizationId);

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [statusFilter, setStatusFilter] = useState<"ALL" | CustomerStatus>(
    (searchParams.get("status")?.toUpperCase() as "ALL" | CustomerStatus) ||
      "ALL"
  );
  const [sortMode, setSortMode] = useState<SortMode>("name-asc");
  const [page, setPage] = useState(
    Math.max(1, Number(searchParams.get("page") ?? "1") || 1)
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (statusFilter !== "ALL" && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.contactName.toLowerCase().includes(q)
      );
    });
  }, [customers, search, statusFilter]);

  const sorted = useMemo(() => {
    const copy = [...filtered];
    copy.sort((a, b) => {
      if (sortMode === "name-asc") return a.name.localeCompare(b.name);
      if (sortMode === "name-desc") return b.name.localeCompare(a.name);
      return b.createdAt.localeCompare(a.createdAt);
    });
    return copy;
  }, [filtered, sortMode]);

  const totalPages = Math.max(
    1,
    Math.ceil(sorted.length / CUSTOMERS_PAGE_SIZE)
  );
  const safePage = Math.min(page, totalPages);

  const paged = useMemo(() => {
    const start = (safePage - 1) * CUSTOMERS_PAGE_SIZE;
    return sorted.slice(start, start + CUSTOMERS_PAGE_SIZE);
  }, [sorted, safePage]);

  const hasActiveFilters = search.trim() !== "" || statusFilter !== "ALL";

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setPage(1);
  };

  const handleHeaderSort = (key: string) => {
    if (key === "name") {
      setSortMode((prev) => (prev === "name-asc" ? "name-desc" : "name-asc"));
      setPage(1);
    }
  };

  const columns: DataTableColumn<CustomerRecord>[] = [
    {
      key: "name",
      header: "CUSTOMER",
      sortable: true,
      render: (c) => (
        <div>
          <div style={{ fontWeight: 600, color: "var(--color-text-heading)" }}>
            {c.name}
          </div>
          <div
            style={{
              marginTop: "2px",
              fontSize: "var(--text-caption-size)",
              color: "var(--color-text-muted)",
            }}
          >
            {c.code}
          </div>
        </div>
      ),
    },
    {
      key: "contact",
      header: "PRIMARY CONTACT",
      render: (c) => (
        <div>
          <div style={{ fontWeight: 500, color: "var(--color-text-heading)" }}>
            {c.contactName}
          </div>
          <div
            style={{
              marginTop: "2px",
              fontSize: "var(--text-caption-size)",
              color: "var(--color-text-muted)",
            }}
          >
            {c.email}
          </div>
        </div>
      ),
    },
    {
      key: "locations",
      header: "LOCATIONS",
      render: (c) => (
        <span style={{ color: "var(--color-text-secondary)" }}>
          {c.locationsCount} {c.locationsCount === 1 ? "location" : "locations"}
        </span>
      ),
    },
    {
      key: "status",
      header: "STATUS",
      render: (c) => <StatusBadge status={c.status} />,
    },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (c) => {
        const menuItems = [
          { label: "View details", href: CUSTOMER_ROUTES.DETAILS(c.id) },
          ...(permissions.canEditCustomers
            ? [{ label: "Edit record", href: CUSTOMER_ROUTES.EDIT(c.id) }]
            : []),
          { label: "View locations", href: CUSTOMER_ROUTES.LOCATIONS(c.id) },
        ];
        return (
          <RowActionMenu
            ariaLabel={`Actions for ${c.name}`}
            items={menuItems}
          />
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Customer Management"
        title="Customers"
        description="Manage customer records, contacts and service locations."
        action={
          permissions.canCreateCustomers ? (
            <Link
              href={CUSTOMER_ROUTES.CREATE}
              style={{ textDecoration: "none" }}
            >
              <Button variant="primary" size="compact">
                Create Customer
              </Button>
            </Link>
          ) : undefined
        }
      />

      <Card padding="md">
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <FilterBar
            searchPlaceholder="Search customers by name, email or ID"
            searchValue={search}
            onSearchChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            filters={[
              {
                id: "customer-status",
                label: "Filter by status",
                value: statusFilter,
                options: [
                  { value: "ALL", label: "All statuses" },
                  { value: "ACTIVE", label: "Active" },
                  { value: "INACTIVE", label: "Inactive" },
                ],
                onChange: (val) => {
                  setStatusFilter(val as "ALL" | CustomerStatus);
                  setPage(1);
                },
              },
              {
                id: "customer-sort",
                label: "Sort customers",
                value: sortMode,
                options: [
                  { value: "name-asc", label: "Name A–Z ↓" },
                  { value: "name-desc", label: "Name Z–A ↑" },
                  { value: "newest", label: "Newest first" },
                ],
                onChange: (val) => {
                  setSortMode(val as SortMode);
                  setPage(1);
                },
              },
            ]}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={clearFilters}
          />

          <DataTable
            columns={columns}
            data={paged}
            rowKey={(c) => c.id}
            loading={loading}
            sortKey={sortMode === "newest" ? undefined : "name"}
            sortDirection={sortMode === "name-desc" ? "desc" : "asc"}
            onSortChange={handleHeaderSort}
            onRowClick={(c) => router.push(CUSTOMER_ROUTES.DETAILS(c.id))}
            errorState={
              error ? (
                <ErrorState
                  message={`Unable to load customers. ${CUSTOMER_MESSAGES.CUSTOMER_LOAD_ERROR}`}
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
              hasActiveFilters ? (
                <EmptyState
                  title="No customers found"
                  description={`No customers match "${search.trim() || statusFilter}". Try another term or clear your filters.`}
                  action={
                    <Button
                      variant="secondary"
                      size="compact"
                      onClick={clearFilters}
                    >
                      Clear filters
                    </Button>
                  }
                />
              ) : (
                <EmptyState
                  title="No customers"
                  description="Create your first customer to keep contacts and service locations in one place."
                  action={
                    permissions.canCreateCustomers ? (
                      <Link
                        href={CUSTOMER_ROUTES.CREATE}
                        style={{ textDecoration: "none" }}
                      >
                        <Button variant="primary" size="compact">
                          Create Customer
                        </Button>
                      </Link>
                    ) : undefined
                  }
                />
              )
            }
            renderMobileCard={(c) => (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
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
                    {c.name}
                  </div>
                  <div
                    style={{
                      fontSize: "12px",
                      color: "var(--color-text-muted)",
                    }}
                  >
                    {c.code}
                  </div>
                </div>

                <div style={{ fontSize: "12px", color: "var(--color-text-secondary)" }}>
                  <div>{c.contactName}</div>
                  <div style={{ color: "var(--color-text-muted)" }}>{c.email}</div>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px",
                  }}
                >
                  <span style={{ fontSize: "12px", color: "var(--color-text-secondary)" }}>
                    {c.locationsCount}{" "}
                    {c.locationsCount === 1 ? "location" : "locations"}
                  </span>
                  <StatusBadge status={c.status} />
                </div>

                <div>
                  <Link
                    href={CUSTOMER_ROUTES.DETAILS(c.id)}
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      fontSize: "13px",
                      fontWeight: 600,
                      color: "var(--color-accent)",
                    }}
                  >
                    View details →
                  </Link>
                </div>
              </div>
            )}
            footer={
              <Pagination
                page={safePage}
                pageSize={CUSTOMERS_PAGE_SIZE}
                totalItems={sorted.length}
                itemLabel="customers"
                onPageChange={setPage}
              />
            }
          />
        </div>
      </Card>
    </div>
  );
}
