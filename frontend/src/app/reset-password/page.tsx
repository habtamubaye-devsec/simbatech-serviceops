import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { LoadingState } from "@/components/common/LoadingState";

export const metadata: Metadata = {
  title: "Reset Password | Simbatech ServiceOps",
};

export default function ResetPasswordPage() {
  return (
    <AuthLayout>
      <Suspense fallback={<LoadingState message="Preparing password reset..." />}>
        <ResetPasswordForm />
      </Suspense>
    </AuthLayout>
  );
}
