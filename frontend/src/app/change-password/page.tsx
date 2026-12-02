import type { Metadata } from "next";
import { AccountSettingsLayout } from "@/components/profile/AccountSettingsLayout";
import { ChangePasswordForm } from "@/components/profile/ChangePasswordForm";

export const metadata: Metadata = {
  title: "Change Password | Simbatech ServiceOps",
};

export default function ChangePasswordPage() {
  return (
    <AccountSettingsLayout activeTab="change-password">
      <ChangePasswordForm />
    </AccountSettingsLayout>
  );
}
