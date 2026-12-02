import type { Metadata } from "next";
import { OrganizationLayout } from "@/components/organization/OrganizationLayout";
import { OrganizationProfileView } from "@/components/organization/OrganizationProfileView";

export const metadata: Metadata = {
  title: "Organization Profile | Simbatech ServiceOps",
};

export default function OrganizationProfilePage() {
  return (
    <OrganizationLayout
      breadcrumbLabel="Organization profile"
      activeNav="profile"
    >
      <OrganizationProfileView />
    </OrganizationLayout>
  );
}
