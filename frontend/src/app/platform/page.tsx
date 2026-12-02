import type { Metadata } from "next";
import { PlatformLayout } from "@/components/platform/PlatformLayout";
import { PlatformDashboardView } from "@/components/platform/dashboard/PlatformDashboardView";

export const metadata: Metadata = {
  title: "Platform Dashboard | Simbatech ServiceOps",
};

export default function PlatformDashboardPage() {
  return (
    <PlatformLayout headerTitle="Platform Dashboard" activeNav="dashboard">
      <PlatformDashboardView />
    </PlatformLayout>
  );
}
