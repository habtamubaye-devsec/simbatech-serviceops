import React, { Suspense } from "react";
import type { Metadata } from "next";
import { PlatformLayout } from "@/components/platform/PlatformLayout";
import { EditOrganizationRouteClient } from "@/components/platform/organizations/OrganizationRouteClients";
import { LoadingState } from "@/components/common/LoadingState";

export const metadata: Metadata = {
  title: "Edit Organization | Simbatech ServiceOps",
};

export default function EditOrganizationPage() {
  return (
    <PlatformLayout headerTitle="Edit Organization" activeNav="organizations">
      <Suspense fallback={<LoadingState message="Loading organization..." />}>
        <EditOrganizationRouteClient />
      </Suspense>
    </PlatformLayout>
  );
}
