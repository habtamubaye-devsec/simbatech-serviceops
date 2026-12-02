import React, { Suspense } from "react";
import type { Metadata } from "next";
import { OrganizationLayout } from "@/components/organization/OrganizationLayout";
import { CustomerDetailsRouteClient } from "@/components/customers/CustomerRouteClients";
import { LoadingState } from "@/components/common/LoadingState";

export const metadata: Metadata = {
  title: "Customer Details | Simbatech ServiceOps",
};

export default function CustomerDetailsPage() {
  return (
    <OrganizationLayout
      breadcrumbRoot="Customer Management"
      breadcrumbLabel="Customer Details"
      activeNav="customers"
    >
      <Suspense
        fallback={<LoadingState message="Loading customer details..." />}
      >
        <CustomerDetailsRouteClient />
      </Suspense>
    </OrganizationLayout>
  );
}
