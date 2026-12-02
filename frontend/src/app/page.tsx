"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AUTH_ROUTES } from "@/constants/auth";
import {
  PLATFORM_ROUTES,
  PLATFORM_SUPER_ADMIN_ROLE,
} from "@/constants/platform";
import { useAuth } from "@/hooks/useAuth";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { LoadingState } from "@/components/common/LoadingState";

export default function HomePage() {
  const router = useRouter();
  const { status, user, isHydrated } = useAuth();

  useEffect(() => {
    if (!isHydrated) return;

    if (status === "authenticated") {
      if (user?.role === PLATFORM_SUPER_ADMIN_ROLE) {
        router.replace(PLATFORM_ROUTES.DASHBOARD);
      } else {
        router.replace(AUTH_ROUTES.PROFILE);
      }
    } else if (status === "verification_required") {
      router.replace(AUTH_ROUTES.VERIFY_EMAIL);
    } else if (status === "unauthorized") {
      router.replace(AUTH_ROUTES.ACCESS_DENIED);
    } else {
      router.replace(AUTH_ROUTES.LOGIN);
    }
  }, [isHydrated, status, user?.role, router]);

  return (
    <AuthLayout>
      <LoadingState message="Preparing Simbatech ServiceOps..." />
    </AuthLayout>
  );
}
