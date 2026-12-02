import React, { Suspense } from "react";
import type { Metadata } from "next";
import { PlatformLayout } from "@/components/platform/PlatformLayout";
import { OrganizationStatusRouteClient } from "@/components/platform/organizations/OrganizationRouteClients";
import { LoadingState } from "@/components/common/LoadingState";

export const metadata: Metadata = {
  title: "Organization Status | Simbatech ServiceOps",
};

export default function OrganizationStatusPage() {
  return (
    <PlatformLayout
      headerTitle="Organization Status"
      activeNav="organizations"
    >
      <Suspense fallback={<LoadingState message="Loading organization..." />}>
        <OrganizationStatusRouteClient />
      </Suspense>
    </PlatformLayout>
  );
}
