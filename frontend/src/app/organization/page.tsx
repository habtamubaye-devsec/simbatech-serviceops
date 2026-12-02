import type { Metadata } from "next";
import { OrganizationLayout } from "@/components/organization/OrganizationLayout";
import { OrganizationDashboardView } from "@/components/organization/OrganizationDashboardView";

export const metadata: Metadata = {
  title: "Organization Dashboard | Simbatech ServiceOps",
};

export default function OrganizationDashboardPage() {
  return (
    <OrganizationLayout breadcrumbLabel="Dashboard" activeNav="dashboard">
      <OrganizationDashboardView />
    </OrganizationLayout>
  );
}
