"use client";

import React from "react";
import Link from "next/link";
import { PLATFORM_ROUTES } from "@/constants/platform";
import { usePlatformDashboard } from "@/hooks/usePlatformDashboard";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/common/Skeleton";
import { PageHeader } from "@/components/platform/PageHeader";
import { DashboardStatCard } from "./DashboardStatCard";
import { OrganizationStatusBar } from "./OrganizationStatusBar";
import { RecentActivityList } from "./RecentActivityList";
import styles from "./PlatformDashboardView.module.css";

export function PlatformDashboardView() {
  const { data, loading, error, refresh } = usePlatformDashboard();

  return (
    <div>
      <PageHeader
        title="Platform overview"
        description="A clear view across your customer organizations."
        action={
          <Link
            href={PLATFORM_ROUTES.ORGANIZATIONS}
            style={{ textDecoration: "none" }}
          >
            <Button variant="secondary" size="compact">
              View organizations
            </Button>
          </Link>
        }
      />

      {loading && (
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div className={styles.statsGrid}>
            {[1, 2, 3].map((idx) => (
              <Card key={idx} padding="md">
                <Skeleton width="55%" height="14px" />
                <div style={{ marginTop: "14px" }}>
                  <Skeleton width="48px" height="32px" />
                </div>
                <div style={{ marginTop: "12px" }}>
                  <Skeleton width="65%" height="12px" />
                </div>
              </Card>
            ))}
          </div>
          <Card padding="md">
            <Skeleton width="40%" height="16px" />
            <div style={{ marginTop: "16px" }}>
              <Skeleton width="100%" height="12px" />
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

      {!loading && !error && data && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div className={styles.statsGrid}>
            <DashboardStatCard
              label="Total organizations"
              value={data.totalOrganizations}
              caption="Registered on the platform"
            />
            <DashboardStatCard
              label="Active organizations"
              value={data.activeOrganizations}
              caption={`${data.activePercentage}% of all organizations`}
            />
            <DashboardStatCard
              label="Inactive organizations"
              value={data.inactiveOrganizations}
              caption={`${data.inactivePercentage}% of all organizations`}
            />
          </div>

          <OrganizationStatusBar
            activeCount={data.activeOrganizations}
            inactiveCount={data.inactiveOrganizations}
            activePercentage={data.activePercentage}
          />

          <RecentActivityList items={data.recentActivity} />
        </div>
      )}
    </div>
  );
}
