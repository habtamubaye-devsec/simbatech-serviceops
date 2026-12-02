"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { AUTH_ROUTES } from "@/constants/auth";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { IconBadge } from "@/components/ui/IconBadge";
import { useToast } from "@/components/ui/Toast";
import { FormActions } from "@/components/form/FormActions";
import { AuthCard } from "./AuthCard";
import { AuthHeader } from "./AuthHeader";

function LockIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

export function AccessDeniedView() {
  const router = useRouter();
  const { user, status, logout } = useAuth();
  const { showToast } = useToast();

  const handlePrimaryAction = async () => {
    if (status === "authenticated" && user) {
      router.push(AUTH_ROUTES.PROFILE);
      return;
    }

    if (user && status === "unauthorized") {
      showToast(
        "The operational dashboard is outside Phase 1 scope. Sign in with an authorized account or manage access.",
        "info"
      );
      await logout();
      router.push(AUTH_ROUTES.LOGIN);
      return;
    }

    router.push(AUTH_ROUTES.LOGIN);
  };

  const handleReturnPrevious = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push(AUTH_ROUTES.LOGIN);
  };

  return (
    <AuthCard>
      <AuthHeader
        icon={
          <IconBadge variant="accent">
            <LockIcon />
          </IconBadge>
        }
        eyebrow="403 / ACCESS DENIED"
        title="This area is restricted"
        subtitle="You don't have permission to access this resource. Contact your administrator if you need access."
      />

      <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
        <FormActions>
          <Button
            type="button"
            variant="primary"
            fullWidth
            onClick={handlePrimaryAction}
          >
            {status === "authenticated" ? "Go to Account Profile" : "Go to Dashboard"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            fullWidth
            onClick={handleReturnPrevious}
          >
            Return to Previous Page
          </Button>
        </FormActions>

        {user && (
          <p
            style={{
              margin: 0,
              fontSize: "var(--text-caption-size)",
              color: "var(--color-text-muted)",
            }}
          >
            Signed in as {user.email}
          </p>
        )}
      </div>
    </AuthCard>
  );
}
