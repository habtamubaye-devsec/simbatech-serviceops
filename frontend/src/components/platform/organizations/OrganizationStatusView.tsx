"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PLATFORM_MESSAGES, PLATFORM_ROUTES } from "@/constants/platform";
import { useAuth } from "@/hooks/useAuth";
import { useOrganization } from "@/hooks/useOrganization";
import { PlatformServiceError } from "@/services/organization.service";
import type { OrganizationStatus } from "@/types/platform";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/Toast";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/common/Skeleton";
import { PageHeader } from "@/components/platform/PageHeader";

export function OrganizationStatusView({ id }: { id: string }) {
  const { user } = useAuth();
  const { organization, loading, error, refresh, updateStatus } =
    useOrganization(id);
  const { showToast } = useToast();

  const [isUpdating, setIsUpdating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [completedTransition, setCompletedTransition] = useState<
    OrganizationStatus | null
  >(null);

  const handleToggleStatus = async (targetStatus: OrganizationStatus) => {
    setActionError(null);
    setIsUpdating(true);
    try {
      const actor = user
        ? { fullName: user.fullName, email: user.email }
        : undefined;
      await updateStatus(targetStatus, actor);
      setCompletedTransition(targetStatus);
      showToast(
        targetStatus === "INACTIVE"
          ? PLATFORM_MESSAGES.ORG_DEACTIVATED
          : PLATFORM_MESSAGES.ORG_ACTIVATED,
        "success"
      );
    } catch (err) {
      setActionError(
        err instanceof PlatformServiceError
          ? err.message
          : PLATFORM_MESSAGES.ORG_STATUS_ERROR
      );
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="PLATFORM WORKSPACE / ORGANIZATIONS"
        title="Organization status"
        description="Review and change the organization's platform status."
      />

      {loading && (
        <Card padding="md">
          <Skeleton width="45%" height="20px" />
          <div style={{ marginTop: "12px" }}>
            <Skeleton width="120px" height="14px" />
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
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            maxWidth: "820px",
          }}
        >
          <Card padding="md">
            <h2
              style={{
                margin: 0,
                fontSize: "17px",
                fontWeight: 700,
                color: "var(--color-text-heading)",
              }}
            >
              {organization.name}
            </h2>
            <p
              style={{
                margin: "4px 0 0",
                fontSize: "var(--text-caption-size)",
                color: "var(--color-text-muted)",
              }}
            >
              {organization.code}
            </p>
          </Card>

          <Card
            padding="md"
            style={
              actionError
                ? { borderColor: "var(--color-error-border)" }
                : undefined
            }
          >
            <div
              style={{
                paddingBottom: "16px",
                marginBottom: "18px",
                borderBottom: "1px solid var(--color-border-subtle)",
              }}
            >
              <div
                style={{
                  fontSize: "var(--text-caption-size)",
                  color: "var(--color-text-muted)",
                  marginBottom: "8px",
                }}
              >
                Current status
              </div>
              <StatusBadge status={organization.status} />
            </div>

            {actionError ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <h3
                  style={{
                    margin: 0,
                    fontSize: "16px",
                    fontWeight: 700,
                    color: "var(--color-text-heading)",
                  }}
                >
                  {PLATFORM_MESSAGES.ORG_STATUS_ERROR}
                </h3>
                <Alert variant="error">
                  The change was not saved. The organization is still{" "}
                  {organization.status === "ACTIVE" ? "active" : "inactive"}. Try
                  again.
                </Alert>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                  <Button
                    type="button"
                    variant="primary"
                    size="compact"
                    loading={isUpdating}
                    onClick={() =>
                      handleToggleStatus(
                        organization.status === "ACTIVE" ? "INACTIVE" : "ACTIVE"
                      )
                    }
                  >
                    Try again
                  </Button>
                  <Link
                    href={PLATFORM_ROUTES.ORGANIZATION_DETAILS(organization.id)}
                    style={{ textDecoration: "none" }}
                  >
                    <Button type="button" variant="secondary" size="compact">
                      Back to details
                    </Button>
                  </Link>
                </div>
              </div>
            ) : completedTransition ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <h3
                  style={{
                    margin: 0,
                    fontSize: "16px",
                    fontWeight: 700,
                    color: "var(--color-text-heading)",
                  }}
                >
                  {completedTransition === "INACTIVE"
                    ? PLATFORM_MESSAGES.ORG_DEACTIVATED
                    : PLATFORM_MESSAGES.ORG_ACTIVATED}
                </h3>
                <p
                  style={{
                    margin: 0,
                    fontSize: "var(--text-label-size)",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  {completedTransition === "INACTIVE"
                    ? `${organization.name} is now inactive. You can activate it again when needed.`
                    : `${organization.name} is now active.`}
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                  {completedTransition === "INACTIVE" ? (
                    <Button
                      type="button"
                      variant="primary"
                      size="compact"
                      loading={isUpdating}
                      onClick={() => handleToggleStatus("ACTIVE")}
                    >
                      Activate organization
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="danger"
                      size="compact"
                      onClick={() => setCompletedTransition(null)}
                    >
                      Manage status
                    </Button>
                  )}
                  <Link
                    href={PLATFORM_ROUTES.ORGANIZATION_DETAILS(organization.id)}
                    style={{ textDecoration: "none" }}
                  >
                    <Button type="button" variant="secondary" size="compact">
                      Back to details
                    </Button>
                  </Link>
                </div>
              </div>
            ) : organization.status === "ACTIVE" ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <h3
                  style={{
                    margin: 0,
                    fontSize: "16px",
                    fontWeight: 700,
                    color: "var(--color-text-heading)",
                  }}
                >
                  Deactivate this organization?
                </h3>
                <p
                  style={{
                    margin: 0,
                    fontSize: "var(--text-label-size)",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  The organization status will change from Active to Inactive.
                  Confirm that you want to continue.
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                  <Button
                    type="button"
                    variant="danger"
                    size="compact"
                    loading={isUpdating}
                    loadingText="Deactivating..."
                    onClick={() => handleToggleStatus("INACTIVE")}
                  >
                    Confirm deactivation
                  </Button>
                  <Link
                    href={PLATFORM_ROUTES.ORGANIZATION_DETAILS(organization.id)}
                    style={{ textDecoration: "none" }}
                  >
                    <Button
                      type="button"
                      variant="secondary"
                      size="compact"
                      disabled={isUpdating}
                    >
                      Back to details
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <h3
                  style={{
                    margin: 0,
                    fontSize: "16px",
                    fontWeight: 700,
                    color: "var(--color-text-heading)",
                  }}
                >
                  Activate this organization?
                </h3>
                <p
                  style={{
                    margin: 0,
                    fontSize: "var(--text-label-size)",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  The organization status will change from Inactive to Active.
                  Confirm that you want to continue.
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                  <Button
                    type="button"
                    variant="primary"
                    size="compact"
                    loading={isUpdating}
                    loadingText="Activating..."
                    onClick={() => handleToggleStatus("ACTIVE")}
                  >
                    Confirm activation
                  </Button>
                  <Link
                    href={PLATFORM_ROUTES.ORGANIZATION_DETAILS(organization.id)}
                    style={{ textDecoration: "none" }}
                  >
                    <Button
                      type="button"
                      variant="secondary"
                      size="compact"
                      disabled={isUpdating}
                    >
                      Back to details
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
