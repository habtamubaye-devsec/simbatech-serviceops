import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { EmailVerificationForm } from "@/components/auth/EmailVerificationForm";
import { LoadingState } from "@/components/common/LoadingState";

export const metadata: Metadata = {
  title: "Verify Email | Simbatech ServiceOps",
};

export default function EmailVerificationPage() {
  return (
    <AuthLayout>
      <Suspense fallback={<LoadingState message="Loading verification status..." />}>
        <EmailVerificationForm />
      </Suspense>
    </AuthLayout>
  );
}
