import React, { Suspense } from "react";
import type { Metadata } from "next";
import { OrganizationLayout } from "@/components/organization/OrganizationLayout";
import { CustomersListView } from "@/components/customers/CustomersListView";
import { LoadingState } from "@/components/common/LoadingState";

export const metadata: Metadata = {
  title: "Customers | Simbatech ServiceOps",
};

export default function CustomersPage() {
  return (
    <OrganizationLayout
      breadcrumbRoot="Customer Management"
      breadcrumbLabel="Customers"
      activeNav="customers"
    >
      <Suspense fallback={<LoadingState message="Loading customers..." />}>
        <CustomersListView />
      </Suspense>
    </OrganizationLayout>
  );
}
