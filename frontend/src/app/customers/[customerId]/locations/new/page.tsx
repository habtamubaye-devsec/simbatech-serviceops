import React, { Suspense } from "react";
import type { Metadata } from "next";
import { OrganizationLayout } from "@/components/organization/OrganizationLayout";
import { CreateLocationRouteClient } from "@/components/customers/CustomerRouteClients";
import { LoadingState } from "@/components/common/LoadingState";

export const metadata: Metadata = {
  title: "Create Location | Simbatech ServiceOps",
};

export default function CreateLocationPage() {
  return (
    <OrganizationLayout
      breadcrumbRoot="Customer Management"
      breadcrumbLabel="Create Location"
      activeNav="customers"
    >
      <Suspense
        fallback={<LoadingState message="Loading customer context..." />}
      >
        <CreateLocationRouteClient />
      </Suspense>
    </OrganizationLayout>
  );
}
