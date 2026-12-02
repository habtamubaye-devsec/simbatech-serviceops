import type { Metadata } from "next";
import { PlatformLayout } from "@/components/platform/PlatformLayout";
import { OrganizationsListView } from "@/components/platform/organizations/OrganizationsListView";

export const metadata: Metadata = {
  title: "Organizations | Simbatech ServiceOps",
};

export default function OrganizationsPage() {
  return (
    <PlatformLayout headerTitle="Organizations" activeNav="organizations">
      <OrganizationsListView />
    </PlatformLayout>
  );
}
