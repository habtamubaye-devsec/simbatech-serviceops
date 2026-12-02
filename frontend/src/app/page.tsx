"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AUTH_ROUTES } from "@/constants/auth";
import { useAuth } from "@/hooks/useAuth";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { LoadingState } from "@/components/common/LoadingState";

export default function HomePage() {
  const router = useRouter();
  const { status, isHydrated } = useAuth();

  useEffect(() => {
    if (!isHydrated) return;

    if (status === "authenticated") {
      router.replace(AUTH_ROUTES.PROFILE);
    } else if (status === "verification_required") {
      router.replace(AUTH_ROUTES.VERIFY_EMAIL);
    } else if (status === "unauthorized") {
      router.replace(AUTH_ROUTES.ACCESS_DENIED);
    } else {
      router.replace(AUTH_ROUTES.LOGIN);
    }
  }, [isHydrated, status, router]);

  return (
    <AuthLayout>
      <LoadingState message="Preparing Simbatech ServiceOps..." />
    </AuthLayout>
  );
}
