import type { Metadata } from "next";
import { PlatformLayout } from "@/components/platform/PlatformLayout";
import { PlatformUsersView } from "@/components/platform/users/PlatformUsersView";

export const metadata: Metadata = {
  title: "Platform Users | Simbatech ServiceOps",
};

export default function PlatformUsersPage() {
  return (
    <PlatformLayout headerTitle="Platform Users" activeNav="users">
      <PlatformUsersView />
    </PlatformLayout>
  );
}
