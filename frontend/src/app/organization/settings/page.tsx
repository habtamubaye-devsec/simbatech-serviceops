import type { Metadata } from "next";
import { OrganizationLayout } from "@/components/organization/OrganizationLayout";
import { OrganizationSettingsView } from "@/components/organization/OrganizationSettingsView";

export const metadata: Metadata = {
  title: "Organization Settings | Simbatech ServiceOps",
};

export default function OrganizationSettingsPage() {
  return (
    <OrganizationLayout
      breadcrumbLabel="Organization settings"
      activeNav="settings"
    >
      <OrganizationSettingsView />
    </OrganizationLayout>
  );
}
