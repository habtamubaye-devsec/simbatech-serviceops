import type { Metadata } from "next";
import { OrganizationLayout } from "@/components/organization/OrganizationLayout";
import { PrioritySettingsView } from "@/components/organization/PrioritySettingsView";

export const metadata: Metadata = {
  title: "Priority Settings | Simbatech ServiceOps",
};

export default function PrioritySettingsPage() {
  return (
    <OrganizationLayout
      breadcrumbLabel="Priority settings"
      activeNav="priorities"
    >
      <PrioritySettingsView />
    </OrganizationLayout>
  );
}
