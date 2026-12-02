import React, { Suspense } from "react";
import type { Metadata } from "next";
import { OrganizationLayout } from "@/components/organization/OrganizationLayout";
import { CustomerLocationsRouteClient } from "@/components/customers/CustomerRouteClients";
import { LoadingState } from "@/components/common/LoadingState";

export const metadata: Metadata = {
  title: "Customer Locations | Simbatech ServiceOps",
};

export default function CustomerLocationsPage() {
  return (
    <OrganizationLayout
      breadcrumbRoot="Customer Management"
      breadcrumbLabel="Customer Locations"
      activeNav="customers"
    >
      <Suspense fallback={<LoadingState message="Loading locations..." />}>
        <CustomerLocationsRouteClient />
      </Suspense>
    </OrganizationLayout>
  );
}
