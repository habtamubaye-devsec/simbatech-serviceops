import React, { Suspense } from "react";
import type { Metadata } from "next";
import { PlatformLayout } from "@/components/platform/PlatformLayout";
import { OrganizationDetailsRouteClient } from "@/components/platform/organizations/OrganizationRouteClients";
import { LoadingState } from "@/components/common/LoadingState";

export const metadata: Metadata = {
  title: "Organization Details | Simbatech ServiceOps",
};

export default function OrganizationDetailsPage() {
  return (
    <PlatformLayout
      headerTitle="Organization Details"
      activeNav="organizations"
    >
      <Suspense fallback={<LoadingState message="Loading organization..." />}>
        <OrganizationDetailsRouteClient />
      </Suspense>
    </PlatformLayout>
  );
}
