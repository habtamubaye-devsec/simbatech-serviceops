import type { Metadata } from "next";
import { AccountSettingsLayout } from "@/components/profile/AccountSettingsLayout";
import { ProfileForm } from "@/components/profile/ProfileForm";

export const metadata: Metadata = {
  title: "Account Profile | Simbatech ServiceOps",
};

export default function ProfilePage() {
  return (
    <AccountSettingsLayout activeTab="profile">
      <ProfileForm />
    </AccountSettingsLayout>
  );
}
