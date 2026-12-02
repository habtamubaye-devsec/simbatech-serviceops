"use client";

import React from "react";
import Link from "next/link";
import { ORGANIZATION_ROUTES } from "@/constants/organization";
import { useOrganizationContext } from "@/hooks/useOrganizationContext";
import { useOrganizationDashboard } from "@/hooks/useOrganizationDashboard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/common/Skeleton";
import { PageHeader } from "@/components/platform/PageHeader";
import { DashboardStatCard } from "@/components/platform/dashboard/DashboardStatCard";
import {
  OrganizationNavIcon,
  type OrganizationNavKey,
} from "./OrganizationNavIcons";
import styles from "./OrganizationWorkspace.module.css";

const WORKSPACE_LINKS: Array<{
  key: OrganizationNavKey;
  title: string;
  description: string;
  href: string;
}> = [
  {
    key: "profile",
    title: "Organization profile",
    description: "Company name and contact information",
    href: ORGANIZATION_ROUTES.PROFILE,
  },
  {
    key: "categories",
    title: "Service categories",
    description: "Keep your services clearly organized",
    href: ORGANIZATION_ROUTES.CATEGORIES,
  },
  {
    key: "priorities",
    title: "Priority settings",
    description: "Make urgency easy to understand",
    href: ORGANIZATION_ROUTES.PRIORITIES,
  },
  {
    key: "schedule",
    title: "Working schedule",
    description: "Maintain your organization's available hours",
    href: ORGANIZATION_ROUTES.SCHEDULE,
  },
];

export function OrganizationDashboardView() {
  const { organizationId } = useOrganizationContext();
  const { data, loading, error, refresh } =
    useOrganizationDashboard(organizationId);

  return (
    <div>
      <PageHeader
        eyebrow="ORGANIZATION WORKSPACE"
        title="Organization Dashboard"
        description="Your organization at a glance. Keep your workspace ready for service."
      />

      {loading && (
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <Card padding="lg">
            <Skeleton width="35%" height="18px" />
            <div style={{ marginTop: "14px" }}>
              <Skeleton width="55%" height="26px" />
            </div>
          </Card>
          <div className={styles.statsGrid}>
            {[1, 2, 3].map((i) => (
              <Card key={i} padding="md">
                <Skeleton width="60%" height="14px" />
                <div style={{ marginTop: "12px" }}>
                  <Skeleton width="80px" height="28px" />
                </div>
              </Card>
            ))}
          </div>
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
          <Card padding="lg">
            <div style={{ marginBottom: "18px" }}>
              <h2
                style={{
                  margin: 0,
                  fontSize: "16px",
                  fontWeight: 700,
                  color: "var(--color-text-heading)",
                }}
              >
                Ready for the working day
              </h2>
              <p
                style={{
                  margin: "4px 0 0",
                  fontSize: "var(--text-label-size)",
                  color: "var(--color-text-secondary)",
                }}
              >
                Review your organization details and keep your configuration up
                to date.
              </p>
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: "22px",
                    fontWeight: 700,
                    letterSpacing: "-0.02em",
                    color: "var(--color-text-heading)",
                  }}
                >
                  {data.organizationName}
                </div>
                <div
                  style={{
                    marginTop: "4px",
                    fontSize: "var(--text-label-size)",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  {data.companyType} · Organization workspace
                </div>
              </div>

              <Badge variant={data.profileConfigured ? "success" : "neutral"}>
                {data.profileConfigured
                  ? "Profile configured"
                  : "Profile incomplete"}
              </Badge>
            </div>
          </Card>

          <div className={styles.statsGrid}>
            <DashboardStatCard
              label="Service categories"
              value={data.categoriesCount}
              caption="Categories available"
            />
            <DashboardStatCard
              label="Priority settings"
              value={data.prioritiesCount}
              caption="Priority levels"
            />
            <DashboardStatCard
              label="Working schedule"
              value={data.workingDaysLabel}
              caption={data.workingHoursLabel}
            />
          </div>

          <Card padding="lg">
            <div style={{ marginBottom: "16px" }}>
              <h2
                style={{
                  margin: 0,
                  fontSize: "16px",
                  fontWeight: 700,
                  color: "var(--color-text-heading)",
                }}
              >
                Workspace configuration
              </h2>
              <p
                style={{
                  margin: "4px 0 0",
                  fontSize: "var(--text-label-size)",
                  color: "var(--color-text-secondary)",
                }}
              >
                The essentials for a consistent service operation.
              </p>
            </div>

            <div>
              {WORKSPACE_LINKS.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  className={styles.configRow}
                >
                  <div className={styles.configRowLeft}>
                    <span className={styles.configIcon}>
                      <OrganizationNavIcon navKey={item.key} />
                    </span>
                    <div>
                      <div className={styles.configTitle}>{item.title}</div>
                      <div className={styles.configDesc}>
                        {item.description}
                      </div>
                    </div>
                  </div>
                  <span className={styles.chevron} aria-hidden="true">
                    ›
                  </span>
                </Link>
              ))}
            </div>
          </Card>

          <p
            style={{
              margin: 0,
              fontSize: "var(--text-caption-size)",
              color: "var(--color-text-muted)",
            }}
          >
            Overview reflects the current organization configuration.
          </p>
        </div>
      )}
    </div>
  );
}
