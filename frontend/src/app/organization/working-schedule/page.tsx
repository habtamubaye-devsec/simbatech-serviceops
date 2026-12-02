import type { Metadata } from "next";
import { OrganizationLayout } from "@/components/organization/OrganizationLayout";
import { WorkingScheduleView } from "@/components/organization/WorkingScheduleView";

export const metadata: Metadata = {
  title: "Working Schedule Settings | Simbatech ServiceOps",
};

export default function WorkingSchedulePage() {
  return (
    <OrganizationLayout
      breadcrumbLabel="Working schedule"
      activeNav="schedule"
    >
      <WorkingScheduleView />
    </OrganizationLayout>
  );
}
