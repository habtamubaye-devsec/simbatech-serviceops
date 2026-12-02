import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AccessDeniedView } from "@/components/auth/AccessDeniedView";

export const metadata: Metadata = {
  title: "Access Denied | Simbatech ServiceOps",
};

export default function AccessDeniedPage() {
  return (
    <AuthLayout>
      <AccessDeniedView />
    </AuthLayout>
  );
}
