import type { Metadata } from "next";
import { PlatformLayout } from "@/components/platform/PlatformLayout";
import { PlatformSettingsView } from "@/components/platform/settings/PlatformSettingsView";

export const metadata: Metadata = {
  title: "Platform Settings | Simbatech ServiceOps",
};

export default function PlatformSettingsPage() {
  return (
    <PlatformLayout headerTitle="Platform Settings" activeNav="settings">
      <PlatformSettingsView />
    </PlatformLayout>
  );
}
