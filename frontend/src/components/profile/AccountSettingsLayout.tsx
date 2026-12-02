"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AUTH_ROUTES } from "@/constants/auth";
import { ORGANIZATION_ROUTES } from "@/constants/organization";
import {
  PLATFORM_ROUTES,
  PLATFORM_SUPER_ADMIN_ROLE,
} from "@/constants/platform";
import { useAuth } from "@/hooks/useAuth";
import { getOrganizationPermissions } from "@/utils/permissions";
import { Logo } from "@/components/common/Logo";
import { LoadingState } from "@/components/common/LoadingState";
import { useToast } from "@/components/ui/Toast";
import styles from "./AccountSettingsLayout.module.css";

export interface AccountSettingsLayoutProps {
  activeTab: "profile" | "change-password";
  children: React.ReactNode;
}

export function AccountSettingsLayout({
  activeTab,
  children,
}: AccountSettingsLayoutProps) {
  const router = useRouter();
  const { user, status, isHydrated, logout } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    if (!isHydrated) return;
    if (status === "verification_required") {
      router.replace(AUTH_ROUTES.VERIFY_EMAIL);
      return;
    }
    if (status === "unauthorized") {
      router.replace(AUTH_ROUTES.ACCESS_DENIED);
      return;
    }
    if (status === "unauthenticated" || status === "session_expired") {
      router.replace(AUTH_ROUTES.LOGIN);
    }
  }, [isHydrated, status, router]);

  const handleSignOut = async () => {
    await logout();
    showToast("Signed out of Simbatech ServiceOps.", "info");
    router.push(AUTH_ROUTES.LOGIN);
  };

  if (!isHydrated || !user || status !== "authenticated") {
    return (
      <div className={styles.page}>
        <main className={styles.main}>
          <LoadingState message="Verifying your session..." />
        </main>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <div className={styles.topbarInner}>
          <div className={styles.topbarLeft}>
            <Link
              href={AUTH_ROUTES.PROFILE}
              style={{ textDecoration: "none" }}
              aria-label="Simbatech ServiceOps Account settings"
            >
              <Logo tone="dark" />
            </Link>
            <span className={styles.topbarNavLabel}>Account settings</span>
          </div>

          <div className={styles.topbarRight}>
            {user.role === PLATFORM_SUPER_ADMIN_ROLE && (
              <Link
                href={PLATFORM_ROUTES.DASHBOARD}
                className={styles.signOutBtn}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  textDecoration: "none",
                }}
              >
                Platform Admin
              </Link>
            )}
            {user.role !== PLATFORM_SUPER_ADMIN_ROLE &&
              getOrganizationPermissions(user.role, user.hasRestrictedAccess)
                .canAccessWorkspace && (
                <Link
                  href={ORGANIZATION_ROUTES.DASHBOARD}
                  className={styles.signOutBtn}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    textDecoration: "none",
                  }}
                >
                  Organization Workspace
                </Link>
              )}
            <span className={styles.topbarUserName}>{user.fullName}</span>
            <span className={styles.avatar} aria-hidden="true">
              {user.avatarInitials}
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className={styles.signOutBtn}
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Account settings</h1>
          <p className={styles.pageSubtitle}>
            Manage your personal details and account security.
          </p>
        </div>

        <div className={styles.grid}>
          <aside className={styles.sidebar} aria-label="Account settings menu">
            <div className={styles.userSummary}>
              <span
                className={`${styles.avatar} ${styles.userSummaryAvatar}`}
                aria-hidden="true"
              >
                {user.avatarInitials}
              </span>
              <div>
                <p className={styles.userSummaryName}>{user.fullName}</p>
                <p className={`${styles.userSummaryMeta} ${styles.userSummaryMetaCompact}`}>
                  {user.role} · {user.organization}
                </p>
                <div className={`${styles.userSummaryMeta} ${styles.userSummaryMetaDesktop}`}>
                  <div>{user.role}</div>
                  <div>{user.organization}</div>
                </div>
              </div>
            </div>

            <nav className={styles.tabs} aria-label="Settings sections">
              <Link
                href={AUTH_ROUTES.PROFILE}
                aria-current={activeTab === "profile" ? "page" : undefined}
                className={`${styles.tab} ${
                  activeTab === "profile" ? styles.tabActive : ""
                }`}
              >
                Account profile
              </Link>
              <Link
                href={AUTH_ROUTES.CHANGE_PASSWORD}
                aria-current={
                  activeTab === "change-password" ? "page" : undefined
                }
                className={`${styles.tab} ${
                  activeTab === "change-password" ? styles.tabActive : ""
                }`}
              >
                Change password
              </Link>
            </nav>
          </aside>

          <section className={styles.card}>{children}</section>
        </div>
      </main>

      <footer className={styles.footer}>
        <span>© 2026 Simbatech</span>
        <span className={styles.footerRight}>
          Your account. Your secure workspace.
        </span>
      </footer>
    </div>
  );
}
