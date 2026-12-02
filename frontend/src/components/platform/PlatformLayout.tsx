"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AUTH_ROUTES } from "@/constants/auth";
import {
  PLATFORM_NAV_ITEMS,
  PLATFORM_ROUTES,
  PLATFORM_SUPER_ADMIN_ROLE,
} from "@/constants/platform";
import { useAuth } from "@/hooks/useAuth";
import { LoadingState } from "@/components/common/LoadingState";
import { useToast } from "@/components/ui/Toast";
import { PlatformNavIcon, type PlatformNavKey } from "./PlatformNavIcons";
import styles from "./PlatformLayout.module.css";

export interface PlatformLayoutProps {
  headerTitle: string;
  activeNav: PlatformNavKey;
  children: React.ReactNode;
}

function AccountMenuItems({
  fullName,
  email,
  onClose,
  onSignOut,
}: {
  fullName: string;
  email: string;
  onClose: () => void;
  onSignOut: () => void;
}) {
  return (
    <div className={styles.accountMenu} role="menu">
      <div className={styles.accountMenuHeader}>
        <div className={styles.accountMenuName}>{fullName}</div>
        <div className={styles.accountMenuEmail}>{email}</div>
      </div>
      <Link
        href={AUTH_ROUTES.PROFILE}
        role="menuitem"
        className={styles.accountMenuItem}
        onClick={onClose}
      >
        Account profile
      </Link>
      <Link
        href={AUTH_ROUTES.CHANGE_PASSWORD}
        role="menuitem"
        className={styles.accountMenuItem}
        onClick={onClose}
      >
        Change password
      </Link>
      <button
        type="button"
        role="menuitem"
        onClick={onSignOut}
        className={`${styles.accountMenuItem} ${styles.accountMenuDanger}`}
      >
        Sign out
      </button>
    </div>
  );
}

export function PlatformLayout({
  headerTitle,
  activeNav,
  children,
}: PlatformLayoutProps) {
  const router = useRouter();
  const { user, status, isHydrated, logout } = useAuth();
  const { showToast } = useToast();

  const [menuOpen, setMenuOpen] = useState(false);
  const desktopMenuRef = useRef<HTMLDivElement | null>(null);
  const mobileMenuRef = useRef<HTMLDivElement | null>(null);

  const isAuthorizedSuperAdmin =
    isHydrated &&
    status === "authenticated" &&
    user?.role === PLATFORM_SUPER_ADMIN_ROLE;

  useEffect(() => {
    if (!isHydrated) return;

    if (status === "verification_required") {
      router.replace(AUTH_ROUTES.VERIFY_EMAIL);
      return;
    }

    if (status === "unauthenticated" || status === "session_expired") {
      router.replace(AUTH_ROUTES.LOGIN);
      return;
    }

    if (
      status === "unauthorized" ||
      (status === "authenticated" && user?.role !== PLATFORM_SUPER_ADMIN_ROLE)
    ) {
      router.replace(AUTH_ROUTES.ACCESS_DENIED);
    }
  }, [isHydrated, status, user?.role, router]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const inDesktop = desktopMenuRef.current?.contains(target);
      const inMobile = mobileMenuRef.current?.contains(target);
      if (!inDesktop && !inMobile) {
        setMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [menuOpen]);

  const handleSignOut = async () => {
    setMenuOpen(false);
    await logout();
    showToast("Signed out of Simbatech ServiceOps.", "info");
    router.push(AUTH_ROUTES.LOGIN);
  };

  if (!isAuthorizedSuperAdmin || !user) {
    return (
      <div className={styles.shell}>
        <main className={styles.mainColumn} style={{ justifyContent: "center" }}>
          <LoadingState message="Verifying platform administrator access..." />
        </main>
      </div>
    );
  }

  return (
    <div className={styles.shell}>
      {/* Desktop & Tablet Sidebar */}
      <aside className={styles.sidebar} aria-label="Platform administration navigation">
        <div>
          <Link
            href={PLATFORM_ROUTES.DASHBOARD}
            className={styles.brandMonogram}
            aria-label="Simbatech ServiceOps"
          >
            S
          </Link>

          <Link href={PLATFORM_ROUTES.DASHBOARD} className={styles.brandFull}>
            <span className={styles.brandWordmark}>simbatech</span>
            <span className={styles.brandSub}>ServiceOps</span>
          </Link>

          <div className={styles.sidebarSectionLabel}>
            PLATFORM ADMINISTRATION
          </div>

          <nav className={styles.navList} aria-label="Platform modules">
            {PLATFORM_NAV_ITEMS.map((item) => {
              const active = activeNav === item.key;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  title={item.label}
                  aria-label={item.label}
                  aria-current={active ? "page" : undefined}
                  className={`${styles.navLink} ${
                    active ? styles.navLinkActive : ""
                  }`}
                >
                  <PlatformNavIcon navKey={item.key} />
                  <span className={styles.navLabel}>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className={styles.sidebarFooter}>
          <span className={styles.sidebarFooterLabel}>PLATFORM SCOPE</span>
          <span className={styles.sidebarFooterText}>
            Across all organizations
          </span>
          <span className={styles.sidebarFooterSub}>Simbatech ServiceOps</span>
        </div>
      </aside>

      {/* Main Column */}
      <div className={styles.mainColumn}>
        {/* Mobile Header + 2x3 Nav Grid */}
        <header className={styles.mobileShellBar}>
          <div className={styles.mobileTopRow}>
            <Link href={PLATFORM_ROUTES.DASHBOARD} className={styles.mobileBrand}>
              simbatech <span className={styles.mobileBrandSub}>/ ServiceOps</span>
            </Link>

            <div className={styles.accountWrap} ref={mobileMenuRef}>
              <button
                type="button"
                className={styles.accountTrigger}
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                <span style={{ fontSize: "12px", fontWeight: 600 }}>
                  Account ▾
                </span>
              </button>

              {menuOpen && (
                <AccountMenuItems
                  fullName={user.fullName}
                  email={user.email}
                  onClose={() => setMenuOpen(false)}
                  onSignOut={handleSignOut}
                />
              )}
            </div>
          </div>

          <nav className={styles.mobileNavGrid} aria-label="Platform modules mobile">
            {PLATFORM_NAV_ITEMS.map((item) => {
              const active = activeNav === item.key;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`${styles.mobileNavItem} ${
                    active ? styles.mobileNavItemActive : ""
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>

        {/* Desktop & Tablet Top Header */}
        <header className={styles.desktopHeader}>
          <span className={styles.headerTitle}>{headerTitle}</span>

          <div className={styles.accountWrap} ref={desktopMenuRef}>
            <button
              type="button"
              className={styles.accountTrigger}
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
            >
              <span>
                <span className={styles.accountRole}>
                  Platform Super Administrator
                </span>
                <span className={styles.accountWorkspace}>
                  Platform workspace
                </span>
              </span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={{ color: "var(--color-text-muted)" }}
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {menuOpen && (
              <AccountMenuItems
                fullName={user.fullName}
                email={user.email}
                onClose={() => setMenuOpen(false)}
                onSignOut={handleSignOut}
              />
            )}
          </div>
        </header>

        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
