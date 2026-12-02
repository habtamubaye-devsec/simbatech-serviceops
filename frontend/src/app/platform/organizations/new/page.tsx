import type { Metadata } from "next";
import { PlatformLayout } from "@/components/platform/PlatformLayout";
import { OrganizationForm } from "@/components/platform/organizations/OrganizationForm";

export const metadata: Metadata = {
  title: "Create Organization | Simbatech ServiceOps",
};

export default function CreateOrganizationPage() {
  return (
    <PlatformLayout headerTitle="Create Organization" activeNav="organizations">
      <OrganizationForm mode="create" />
    </PlatformLayout>
  );
}
