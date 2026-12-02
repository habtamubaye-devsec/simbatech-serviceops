"use client";

import React from "react";
import Link from "next/link";
import { PLATFORM_ROUTES } from "@/constants/platform";
import { useOrganization } from "@/hooks/useOrganization";
import { formatUtcDateTimeComma } from "@/utils/date";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/common/Skeleton";
import { DetailRow } from "@/components/platform/DetailRow";
import { PageHeader } from "@/components/platform/PageHeader";
import styles from "./OrganizationLayouts.module.css";

export function OrganizationDetailsView({ id }: { id: string }) {
  const { organization, loading, error, refresh } = useOrganization(id);

  return (
    <div>
      <PageHeader
        eyebrow="PLATFORM WORKSPACE / ORGANIZATIONS"
        title="Organization details"
        description="Review organization information and platform status."
      />

      {loading && (
        <Card padding="lg">
          <Skeleton width="42%" height="22px" />
          <div style={{ marginTop: "12px" }}>
            <Skeleton width="25%" height="14px" />
          </div>
          <div style={{ marginTop: "24px" }}>
            <Skeleton width="100%" height="110px" />
          </div>
        </Card>
      )}

      {!loading && error && (
        <Card padding="md">
          <ErrorState
            message={error}
            action={
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <Button variant="secondary" size="compact" onClick={refresh}>
                  Try again
                </Button>
                <Link
                  href={PLATFORM_ROUTES.ORGANIZATIONS}
                  style={{ textDecoration: "none" }}
                >
                  <Button variant="primary" size="compact">
                    Return to Organizations
                  </Button>
                </Link>
              </div>
            }
          />
        </Card>
      )}

      {!loading && !error && organization && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <Card padding="md">
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: "16px",
              }}
            >
              <div>
                <h2
                  style={{
                    margin: 0,
                    fontSize: "20px",
                    fontWeight: 700,
                    color: "var(--color-text-heading)",
                  }}
                >
                  {organization.name}
                </h2>
                <div
                  style={{
                    marginTop: "4px",
                    marginBottom: "10px",
                    fontSize: "var(--text-caption-size)",
                    color: "var(--color-text-muted)",
                  }}
                >
                  {organization.code}
                </div>
                <StatusBadge status={organization.status} />
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                <Link
                  href={PLATFORM_ROUTES.EDIT_ORGANIZATION(organization.id)}
                  style={{ textDecoration: "none" }}
                >
                  <Button variant="secondary" size="compact">
                    Edit organization
                  </Button>
                </Link>
                <Link
                  href={PLATFORM_ROUTES.ORGANIZATION_STATUS(organization.id)}
                  style={{ textDecoration: "none" }}
                >
                  <Button variant="secondary" size="compact">
                    Manage status
                  </Button>
                </Link>
              </div>
            </div>
          </Card>

          <div className={styles.twoColGrid}>
            <Card padding="md">
              <h3
                style={{
                  margin: "0 0 16px",
                  paddingBottom: "12px",
                  borderBottom: "1px solid var(--color-border-subtle)",
                  fontSize: "15px",
                  fontWeight: 700,
                  color: "var(--color-text-heading)",
                }}
              >
                Organization information
              </h3>
              <dl
                style={{
                  margin: 0,
                  display: "flex",
                  flexDirection: "column",
                  gap: "14px",
                }}
              >
                <DetailRow label="Organization name" value={organization.name} />
                <DetailRow label="Organization ID" value={organization.code} />
                <DetailRow
                  label="Registered"
                  value={formatUtcDateTimeComma(organization.createdAt)}
                />
                <DetailRow
                  label="Last updated"
                  value={formatUtcDateTimeComma(organization.updatedAt)}
                />
              </dl>
            </Card>

            <Card padding="md">
              <h3
                style={{
                  margin: "0 0 16px",
                  paddingBottom: "12px",
                  borderBottom: "1px solid var(--color-border-subtle)",
                  fontSize: "15px",
                  fontWeight: 700,
                  color: "var(--color-text-heading)",
                }}
              >
                Administrative activity
              </h3>

              <div
                style={{
                  paddingBottom: "16px",
                  borderBottom: "1px solid var(--color-border-subtle)",
                }}
              >
                <div
                  style={{
                    fontSize: "var(--text-label-size)",
                    fontWeight: 600,
                    color: "var(--color-text-heading)",
                  }}
                >
                  Organization created
                </div>
                <div
                  style={{
                    marginTop: "4px",
                    fontSize: "var(--text-caption-size)",
                    color: "var(--color-text-muted)",
                    lineHeight: 1.5,
                  }}
                >
                  By {organization.createdBy}
                  <br />
                  {formatUtcDateTimeComma(organization.createdAt)}
                </div>
              </div>

              <div style={{ marginTop: "16px" }}>
                <Link
                  href={`${PLATFORM_ROUTES.AUDIT_LOGS}?search=${encodeURIComponent(
                    organization.name
                  )}`}
                  style={{ textDecoration: "none" }}
                >
                  <Button variant="secondary" size="compact">
                    View audit logs
                  </Button>
                </Link>
              </div>
            </Card>
          </div>

          <div>
            <Link
              href={PLATFORM_ROUTES.ORGANIZATIONS}
              style={{ textDecoration: "none" }}
            >
              <Button variant="secondary" size="compact">
                Back to organizations
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
