import type { Metadata } from "next";
import { PlatformLayout } from "@/components/platform/PlatformLayout";
import { SecurityEventsView } from "@/components/platform/security/SecurityEventsView";

export const metadata: Metadata = {
  title: "Platform Security Events | Simbatech ServiceOps",
};

export default function PlatformSecurityEventsPage() {
  return (
    <PlatformLayout
      headerTitle="Platform Security Events"
      activeNav="security-events"
    >
      <SecurityEventsView />
    </PlatformLayout>
  );
}
