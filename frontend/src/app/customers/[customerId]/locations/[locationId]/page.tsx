import React, { Suspense } from "react";
import type { Metadata } from "next";
import { OrganizationLayout } from "@/components/organization/OrganizationLayout";
import { LocationDetailsRouteClient } from "@/components/customers/CustomerRouteClients";
import { LoadingState } from "@/components/common/LoadingState";

export const metadata: Metadata = {
  title: "Location Details | Simbatech ServiceOps",
};

export default function LocationDetailsPage() {
  return (
    <OrganizationLayout
      breadcrumbRoot="Customer Management"
      breadcrumbLabel="Location Details"
      activeNav="customers"
    >
      <Suspense
        fallback={<LoadingState message="Loading location details..." />}
      >
        <LocationDetailsRouteClient />
      </Suspense>
    </OrganizationLayout>
  );
}
