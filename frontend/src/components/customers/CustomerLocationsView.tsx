"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CUSTOMER_MESSAGES,
  CUSTOMER_ROUTES,
  LOCATIONS_PAGE_SIZE,
} from "@/constants/customer";
import { useCustomer } from "@/hooks/useCustomer";
import { useCustomerLocations } from "@/hooks/useCustomerLocations";
import { useOrganizationContext } from "@/hooks/useOrganizationContext";
import type { CustomerLocation, LocationStatus } from "@/types/customer";
import { Alert } from "@/components/ui/Alert";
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
import styles from "./CustomerLayouts.module.css";

type SortMode = "name-asc" | "name-desc" | "newest";

export function CustomerLocationsView({ customerId }: { customerId: string }) {
  const router = useRouter();
  const { organizationId, permissions } = useOrganizationContext();
  const {
    customer,
    loading: customerLoading,
    notFound: customerNotFound,
  } = useCustomer(organizationId, customerId);
  const { locations, loading, error, refresh } = useCustomerLocations(
    organizationId,
    customerId
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | LocationStatus>(
    "ALL"
  );
  const [sortMode, setSortMode] = useState<SortMode>("name-asc");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return locations.filter((loc) => {
      if (statusFilter !== "ALL" && loc.status !== statusFilter) return false;
      if (!q) return true;
      return (
        loc.name.toLowerCase().includes(q) ||
        loc.code.toLowerCase().includes(q) ||
        loc.streetAddress.toLowerCase().includes(q) ||
        loc.city.toLowerCase().includes(q)
      );
    });
  }, [locations, search, statusFilter]);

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
    Math.ceil(sorted.length / LOCATIONS_PAGE_SIZE)
  );
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => {
    const start = (safePage - 1) * LOCATIONS_PAGE_SIZE;
    return sorted.slice(start, start + LOCATIONS_PAGE_SIZE);
  }, [sorted, safePage]);

  const hasActiveFilters = search.trim() !== "" || statusFilter !== "ALL";
  const clearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setPage(1);
  };

  if (!customerLoading && customerNotFound) {
    return (
      <Card padding="md">
        <ErrorState
          message={CUSTOMER_MESSAGES.CUSTOMER_NOT_FOUND}
          action={
            <Link href={CUSTOMER_ROUTES.LIST} style={{ textDecoration: "none" }}>
              <Button variant="primary" size="compact">
                Return to Customers
              </Button>
            </Link>
          }
        />
      </Card>
    );
  }

  const columns: DataTableColumn<CustomerLocation>[] = [
    {
      key: "name",
      header: "LOCATION",
      sortable: true,
      render: (loc) => (
        <div>
          <div style={{ fontWeight: 600, color: "var(--color-text-heading)" }}>
            {loc.name}
          </div>
          <div
            style={{
              marginTop: "2px",
              fontSize: "var(--text-caption-size)",
              color: "var(--color-text-muted)",
            }}
          >
            {loc.code} · {loc.type}
          </div>
        </div>
      ),
    },
    {
      key: "address",
      header: "ADDRESS",
      render: (loc) => (
        <div>
          <div style={{ color: "var(--color-text-heading)" }}>
            {loc.streetAddress}
          </div>
          <div
            style={{
              marginTop: "2px",
              fontSize: "var(--text-caption-size)",
              color: "var(--color-text-muted)",
            }}
          >
            {[loc.city, loc.country].filter(Boolean).join(", ")}
          </div>
        </div>
      ),
    },
    {
      key: "status",
      header: "STATUS",
      render: (loc) => <StatusBadge status={loc.status} />,
    },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (loc) => {
        const items = [
          {
            label: "View details",
            href: CUSTOMER_ROUTES.LOCATION_DETAILS(customerId, loc.id),
          },
          ...(permissions.canManageLocations
            ? [
                {
                  label: "Edit record",
                  href: CUSTOMER_ROUTES.EDIT_LOCATION(customerId, loc.id),
                },
              ]
            : []),
        ];
        return (
          <RowActionMenu ariaLabel={`Actions for ${loc.name}`} items={items} />
        );
      },
    },
  ];

  const customerName = customer?.name ?? "Customer";

  return (
    <div>
      <nav className={styles.breadcrumbLine} aria-label="Breadcrumb">
        <Link href={CUSTOMER_ROUTES.LIST}>Customers</Link>
        <span aria-hidden="true">/</span>
        <Link href={CUSTOMER_ROUTES.DETAILS(customerId)}>{customerName}</Link>
        <span aria-hidden="true">/</span>
        <span>Locations</span>
      </nav>

      <PageHeader
        eyebrow=""
        title="Customer Locations"
        description={`Service locations for ${customerName}.`}
        action={
          permissions.canManageLocations ? (
            <Link
              href={CUSTOMER_ROUTES.CREATE_LOCATION(customerId)}
              style={{ textDecoration: "none" }}
            >
              <Button variant="primary" size="compact">
                Create Location
              </Button>
            </Link>
          ) : undefined
        }
      />

      {customer && (
        <div style={{ marginBottom: "18px" }}>
          <Alert variant="info" title={customer.name}>
            {customer.code} · {customer.contactName} · {locations.length}{" "}
            {locations.length === 1 ? "service location" : "service locations"}{" "}
            —{" "}
            <Link
              href={CUSTOMER_ROUTES.DETAILS(customer.id)}
              style={{ fontWeight: 600 }}
            >
              Back to customer overview
            </Link>
          </Alert>
        </div>
      )}

      <Card padding="md">
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <FilterBar
            searchPlaceholder="Search locations by name or address"
            searchValue={search}
            onSearchChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            filters={[
              {
                id: "location-status",
                label: "Filter by status",
                value: statusFilter,
                options: [
                  { value: "ALL", label: "All statuses" },
                  { value: "ACTIVE", label: "Active" },
                  { value: "INACTIVE", label: "Inactive" },
                ],
                onChange: (val) => {
                  setStatusFilter(val as "ALL" | LocationStatus);
                  setPage(1);
                },
              },
              {
                id: "location-sort",
                label: "Sort locations",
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
            rowKey={(loc) => loc.id}
            loading={loading}
            sortKey={sortMode === "newest" ? undefined : "name"}
            sortDirection={sortMode === "name-desc" ? "desc" : "asc"}
            onSortChange={(key) => {
              if (key === "name") {
                setSortMode((p) => (p === "name-asc" ? "name-desc" : "name-asc"));
                setPage(1);
              }
            }}
            onRowClick={(loc) =>
              router.push(CUSTOMER_ROUTES.LOCATION_DETAILS(customerId, loc.id))
            }
            errorState={
              error ? (
                <ErrorState
                  message={`Unable to load locations. ${CUSTOMER_MESSAGES.CUSTOMER_LOAD_ERROR}`}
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
                  title="No locations found"
                  description={`No locations match "${search.trim() || statusFilter}". Try another term or clear your filters.`}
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
                  title="No service locations yet"
                  description={`${customerName} has no service locations yet. Create the first location to get started.`}
                  action={
                    permissions.canManageLocations ? (
                      <Link
                        href={CUSTOMER_ROUTES.CREATE_LOCATION(customerId)}
                        style={{ textDecoration: "none" }}
                      >
                        <Button variant="primary" size="compact">
                          Create Location
                        </Button>
                      </Link>
                    ) : undefined
                  }
                />
              )
            }
            renderMobileCard={(loc) => (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px",
                  }}
                >
                  <span
                    style={{
                      fontSize: "14px",
                      fontWeight: 600,
                      color: "var(--color-text-heading)",
                    }}
                  >
                    {loc.name}
                  </span>
                  <StatusBadge status={loc.status} />
                </div>
                <div
                  style={{
                    fontSize: "12px",
                    color: "var(--color-text-muted)",
                  }}
                >
                  {loc.code} · {loc.type}
                </div>
                <div
                  style={{
                    fontSize: "12px",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  {loc.streetAddress}, {loc.city}
                </div>
                <div>
                  <Link
                    href={CUSTOMER_ROUTES.LOCATION_DETAILS(customerId, loc.id)}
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
                pageSize={LOCATIONS_PAGE_SIZE}
                totalItems={sorted.length}
                itemLabel="locations"
                onPageChange={setPage}
              />
            }
          />
        </div>
      </Card>
    </div>
  );
}
