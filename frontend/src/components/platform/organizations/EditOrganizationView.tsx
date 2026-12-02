"use client";

import React from "react";
import Link from "next/link";
import { PLATFORM_ROUTES } from "@/constants/platform";
import { useOrganization } from "@/hooks/useOrganization";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/common/Skeleton";
import { PageHeader } from "@/components/platform/PageHeader";
import { OrganizationForm } from "./OrganizationForm";

export function EditOrganizationView({ id }: { id: string }) {
  const { organization, loading, error, refresh } = useOrganization(id);

  if (loading) {
    return (
      <div>
        <PageHeader
          eyebrow="PLATFORM WORKSPACE / ORGANIZATIONS"
          title="Edit organization"
          description="Update the organization information below."
        />
        <Card padding="lg">
          <Skeleton width="40%" height="20px" />
          <div style={{ marginTop: "16px" }}>
            <Skeleton width="100%" height="48px" />
          </div>
        </Card>
      </div>
    );
  }

  if (error || !organization) {
    return (
      <div>
        <PageHeader
          eyebrow="PLATFORM WORKSPACE / ORGANIZATIONS"
          title="Edit organization"
          description="Update the organization information below."
        />
        <Card padding="md">
          <ErrorState
            message={error ?? "We couldn't find that organization."}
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
      </div>
    );
  }

  return <OrganizationForm mode="edit" organization={organization} />;
}
