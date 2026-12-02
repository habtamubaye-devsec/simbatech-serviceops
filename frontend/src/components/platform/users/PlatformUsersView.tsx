"use client";

import React, { useMemo, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { usePlatformUsers } from "@/hooks/usePlatformUsers";
import type { PlatformUser, PlatformUserStatus } from "@/types/platform";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { FilterBar } from "@/components/filters/FilterBar";
import { DataTable, type DataTableColumn } from "@/components/table/DataTable";
import { PageHeader } from "@/components/platform/PageHeader";

export function PlatformUsersView() {
  const { user } = useAuth();
  const { users, loading, error, refresh } = usePlatformUsers(user?.email);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | PlatformUserStatus>(
    "ALL"
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((item) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.fullName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q)
      );
    });
  }, [users, search, statusFilter]);

  const hasActiveFilters = search.trim() !== "" || statusFilter !== "ALL";
  const clearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
  };

  const columns: DataTableColumn<PlatformUser>[] = [
    {
      key: "user",
      header: "USER",
      render: (item) => (
        <div>
          <div style={{ fontWeight: 600, color: "var(--color-text-heading)" }}>
            {item.fullName}
          </div>
          <div
            style={{
              marginTop: "2px",
              fontSize: "var(--text-caption-size)",
              color: "var(--color-text-muted)",
            }}
          >
            {item.email}
          </div>
          {item.isCurrentAccount && (
            <div
              style={{
                marginTop: "4px",
                fontSize: "11px",
                fontWeight: 600,
                color: "var(--color-accent)",
              }}
            >
              Current account
            </div>
          )}
        </div>
      ),
    },
    {
      key: "role",
      header: "PLATFORM ROLE",
      render: (item) => (
        <span style={{ color: "var(--color-text-secondary)" }}>
          {item.role}
        </span>
      ),
    },
    {
      key: "status",
      header: "STATUS",
      render: (item) => <StatusBadge status={item.status} />,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Platform users"
        description="Manage the people administering the platform."
      />

      <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
        <Alert variant="info" title="Platform administrators only">
          This directory is separate from users within customer organizations.
        </Alert>

        <Card padding="md">
          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <FilterBar
              searchPlaceholder="Search name or email"
              searchValue={search}
              onSearchChange={setSearch}
              filters={[
                {
                  id: "platform-user-status",
                  label: "Filter by status",
                  value: statusFilter,
                  options: [
                    { value: "ALL", label: "All statuses" },
                    { value: "ACTIVE", label: "Active" },
                    { value: "INACTIVE", label: "Inactive" },
                  ],
                  onChange: (val) =>
                    setStatusFilter(val as "ALL" | PlatformUserStatus),
                },
              ]}
              summaryText={`${filtered.length} platform ${
                filtered.length === 1 ? "user" : "users"
              }`}
              hasActiveFilters={hasActiveFilters}
              onClearFilters={clearFilters}
            />

            <DataTable
              columns={columns}
              data={filtered}
              rowKey={(item) => item.id}
              loading={loading}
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
                  title="No users found"
                  description="No platform administrators matched your current search or filter."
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
                      {item.fullName}
                    </div>
                    <div
                      style={{
                        fontSize: "12px",
                        color: "var(--color-text-muted)",
                      }}
                    >
                      {item.email}
                    </div>
                    {item.isCurrentAccount && (
                      <div
                        style={{
                          marginTop: "3px",
                          fontSize: "11px",
                          fontWeight: 600,
                          color: "var(--color-accent)",
                        }}
                      >
                        Current account
                      </div>
                    )}
                  </div>
                  <div
                    style={{
                      fontSize: "12px",
                      color: "var(--color-text-secondary)",
                    }}
                  >
                    {item.role}
                  </div>
                  <div>
                    <StatusBadge status={item.status} />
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
                    Showing {hasActiveFilters ? filtered.length : `all ${filtered.length}`}{" "}
                    platform {filtered.length === 1 ? "user" : "users"}
                  </div>
                ) : undefined
              }
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
