import React, { Suspense } from "react";
import type { Metadata } from "next";
import { OrganizationLayout } from "@/components/organization/OrganizationLayout";
import { EditCustomerRouteClient } from "@/components/customers/CustomerRouteClients";
import { LoadingState } from "@/components/common/LoadingState";

export const metadata: Metadata = {
  title: "Edit Customer | Simbatech ServiceOps",
};

export default function EditCustomerPage() {
  return (
    <OrganizationLayout
      breadcrumbRoot="Customer Management"
      breadcrumbLabel="Edit Customer"
      activeNav="customers"
    >
      <Suspense
        fallback={<LoadingState message="Loading customer record..." />}
      >
        <EditCustomerRouteClient />
      </Suspense>
    </OrganizationLayout>
  );
}
