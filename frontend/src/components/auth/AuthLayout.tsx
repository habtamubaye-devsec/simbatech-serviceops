import React from "react";
import { Logo } from "@/components/common/Logo";
import { FacilityIllustration } from "@/components/common/FacilityIllustration";
import { AuthFooter } from "./AuthFooter";
import styles from "./AuthLayout.module.css";

export interface AuthLayoutProps {
  children: React.ReactNode;
  eyebrow?: string;
}

export function AuthLayout({
  children,
  eyebrow = "ACCOUNT ACCESS",
}: AuthLayoutProps) {
  return (
    <div className={styles.shell}>
      {/* Mobile Header */}
      <header className={styles.mobileHeader}>
        <Logo tone="dark" />
      </header>

      {/* Tablet Banner */}
      <header className={styles.tabletBanner}>
        <Logo tone="light" />
        <p className={styles.tabletHeadline}>
          Keep Every
          <br />
          Operation Moving.
        </p>
      </header>

      {/* Desktop Branded Left Column */}
      <aside className={styles.brandPanel} aria-label="Simbatech ServiceOps overview">
        <div>
          <Logo tone="light" />
        </div>

        <div className={styles.brandBody}>
          <p className={styles.brandEyebrow}>BUILT FOR THE WORK AHEAD</p>
          <h1 className={styles.brandHeading}>
            Keep Every
            <br />
            Operation Moving.
          </h1>
          <p className={styles.brandSubcopy}>
            Manage service teams, work orders, technicians, and maintenance
            operations. All in one place.
          </p>
          <div className={styles.illustrationWrap}>
            <FacilityIllustration />
          </div>
        </div>

        <div className={styles.brandFooter}>
          CONNECTED TEAMS. RELIABLE OPERATIONS.
        </div>
      </aside>

      {/* Right / Main Form Surface */}
      <main className={styles.contentPanel}>
        <div className={styles.eyebrow}>{eyebrow}</div>
        <div className={styles.mainArea}>{children}</div>
        <AuthFooter />
      </main>
    </div>
  );
}
