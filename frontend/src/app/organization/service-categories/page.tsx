import type { Metadata } from "next";
import { OrganizationLayout } from "@/components/organization/OrganizationLayout";
import { ServiceCategoriesView } from "@/components/organization/ServiceCategoriesView";

export const metadata: Metadata = {
  title: "Service Categories | Simbatech ServiceOps",
};

export default function ServiceCategoriesPage() {
  return (
    <OrganizationLayout
      breadcrumbLabel="Service categories"
      activeNav="categories"
    >
      <ServiceCategoriesView />
    </OrganizationLayout>
  );
}
