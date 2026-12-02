"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AUTH_ROUTES } from "@/constants/auth";
import {
  ORGANIZATION_NAV_ITEMS,
  ORGANIZATION_ROUTES,
} from "@/constants/organization";
import { useAuth } from "@/hooks/useAuth";
import { useOrganizationContext } from "@/hooks/useOrganizationContext";
import { LoadingState } from "@/components/common/LoadingState";
import { useToast } from "@/components/ui/Toast";
import {
  OrganizationNavIcon,
  type OrganizationNavKey,
} from "./OrganizationNavIcons";
import styles from "./OrganizationLayout.module.css";

export interface OrganizationLayoutProps {
  breadcrumbLabel: string;
  breadcrumbRoot?: string;
  activeNav: OrganizationNavKey;
  children: React.ReactNode;
}

function OrgAccountDropdown({
  fullName,
  email,
  roleLabel,
  onClose,
  onSignOut,
}: {
  fullName: string;
  email: string;
  roleLabel: string;
  onClose: () => void;
  onSignOut: () => void;
}) {
  return (
    <div className={styles.accountMenu} role="menu">
      <div className={styles.accountMenuHeader}>
        <div className={styles.accountMenuName}>{fullName}</div>
        <div className={styles.accountMenuEmail}>
          {email} · {roleLabel}
        </div>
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

export function OrganizationLayout({
  breadcrumbLabel,
  breadcrumbRoot = "Organization",
  activeNav,
  children,
}: OrganizationLayoutProps) {
  const router = useRouter();
  const { user, status, isHydrated, logout } = useAuth();
  const { organizationName, currentUserRole, permissions } =
    useOrganizationContext();
  const { showToast } = useToast();

  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const desktopMenuRef = useRef<HTMLDivElement | null>(null);
  const mobileMenuRef = useRef<HTMLDivElement | null>(null);

  const isAuthorized =
    isHydrated &&
    status === "authenticated" &&
    permissions.canAccessWorkspace;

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
      (status === "authenticated" && !permissions.canAccessWorkspace)
    ) {
      router.replace(AUTH_ROUTES.ACCESS_DENIED);
    }
  }, [isHydrated, status, permissions.canAccessWorkspace, router]);

  useEffect(() => {
    if (!menuOpen && !drawerOpen) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        menuOpen &&
        !desktopMenuRef.current?.contains(target) &&
        !mobileMenuRef.current?.contains(target)
      ) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setDrawerOpen(false);
      }
    };
    window.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      window.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [menuOpen, drawerOpen]);

  const handleSignOut = async () => {
    setMenuOpen(false);
    setDrawerOpen(false);
    await logout();
    showToast("Signed out of Simbatech ServiceOps.", "info");
    router.push(AUTH_ROUTES.LOGIN);
  };

  if (!isAuthorized || !user) {
    return (
      <div className={styles.shell}>
        <main
          className={styles.mainColumn}
          style={{ justifyContent: "center" }}
        >
          <LoadingState message="Loading organization workspace..." />
        </main>
      </div>
    );
  }

  const roleText = currentUserRole ?? user.role;
  const shortRole = roleText === "Organization Owner" ? "Owner" : roleText.split(" ").pop() ?? "Account";

  return (
    <div className={styles.shell}>
      {/* Desktop & Tablet Sidebar */}
      <aside className={styles.sidebar} aria-label="Organization navigation">
        <div>
          <Link
            href={ORGANIZATION_ROUTES.DASHBOARD}
            className={styles.brandMonogram}
            aria-label="Simbatech ServiceOps"
          >
            S
          </Link>

          <Link href={ORGANIZATION_ROUTES.DASHBOARD} className={styles.brandFull}>
            <span className={styles.brandWordmark}>simbatech</span>
            <span className={styles.brandSub}>SERVICEOPS</span>
          </Link>

          <div className={styles.sidebarSectionLabel}>ORGANIZATION</div>

          <nav className={styles.navList} aria-label="Organization modules">
            {ORGANIZATION_NAV_ITEMS.map((item) => {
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
                  <OrganizationNavIcon navKey={item.key} />
                  <span className={styles.navLabel}>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className={styles.sidebarFooter}>
          <span className={styles.sidebarOrgName}>{organizationName}</span>
          <span className={styles.sidebarOrgSub}>Organization workspace</span>
          <span className={styles.sidebarPhase}>Organization MVP</span>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {drawerOpen && (
        <div
          className={styles.mobileDrawerBackdrop}
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <nav
            className={styles.mobileDrawer}
            aria-label="Organization mobile navigation"
          >
            <div>
              <div className={styles.mobileDrawerHeader}>
                <div>
                  <div style={{ fontSize: "18px", fontWeight: 700 }}>
                    simbatech
                  </div>
                  <div
                    style={{
                      fontSize: "9px",
                      letterSpacing: "0.2em",
                      color: "rgba(255,255,255,0.7)",
                    }}
                  >
                    SERVICEOPS
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className={styles.mobileDrawerClose}
                >
                  ×
                </button>
              </div>

              <div className={styles.navList}>
                {ORGANIZATION_NAV_ITEMS.map((item) => {
                  const active = activeNav === item.key;
                  return (
                    <Link
                      key={item.key}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setDrawerOpen(false)}
                      className={`${styles.navLink} ${
                        active ? styles.navLinkActive : ""
                      }`}
                    >
                      <OrganizationNavIcon navKey={item.key} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className={styles.sidebarFooter}>
              <span className={styles.sidebarOrgName}>{organizationName}</span>
              <span className={styles.sidebarOrgSub}>
                Organization workspace
              </span>
            </div>
          </nav>
        </div>
      )}

      {/* Main Column */}
      <div className={styles.mainColumn}>
        {/* Mobile Top Bar */}
        <header className={styles.mobileBar}>
          <div className={styles.mobileLeft}>
            <button
              type="button"
              className={styles.hamburgerBtn}
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <Link
              href={ORGANIZATION_ROUTES.DASHBOARD}
              className={styles.mobileBrand}
            >
              simbatech
            </Link>
          </div>

          <div className={styles.accountWrap} ref={mobileMenuRef}>
            <button
              type="button"
              className={styles.accountTrigger}
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
            >
              <span>{shortRole} ▾</span>
            </button>
            {menuOpen && (
              <OrgAccountDropdown
                fullName={user.fullName}
                email={user.email}
                roleLabel={roleText}
                onClose={() => setMenuOpen(false)}
                onSignOut={handleSignOut}
              />
            )}
          </div>
        </header>

        {/* Desktop & Tablet Top Bar */}
        <header className={styles.desktopHeader}>
          <div className={styles.breadcrumb}>
            <span>{breadcrumbRoot}</span>
            <span className={styles.breadcrumbSep} aria-hidden="true">
              /
            </span>
            <span className={styles.breadcrumbCurrent}>{breadcrumbLabel}</span>
          </div>

          <div className={styles.accountWrap} ref={desktopMenuRef}>
            <button
              type="button"
              className={styles.accountTrigger}
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
            >
              <span>{roleText} ⌄</span>
            </button>

            {menuOpen && (
              <OrgAccountDropdown
                fullName={user.fullName}
                email={user.email}
                roleLabel={roleText}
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
