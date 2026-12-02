import React, { Suspense } from "react";
import type { Metadata } from "next";
import { OrganizationLayout } from "@/components/organization/OrganizationLayout";
import { EditLocationRouteClient } from "@/components/customers/CustomerRouteClients";
import { LoadingState } from "@/components/common/LoadingState";

export const metadata: Metadata = {
  title: "Edit Location | Simbatech ServiceOps",
};

export default function EditLocationPage() {
  return (
    <OrganizationLayout
      breadcrumbRoot="Customer Management"
      breadcrumbLabel="Edit Location"
      activeNav="customers"
    >
      <Suspense
        fallback={<LoadingState message="Loading location record..." />}
      >
        <EditLocationRouteClient />
      </Suspense>
    </OrganizationLayout>
  );
}
