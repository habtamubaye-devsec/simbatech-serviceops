import React from "react";
import styles from "./AuthFooter.module.css";

export interface AuthFooterProps {
  rightText?: string;
}

export function AuthFooter({
  rightText = "Secure account access",
}: AuthFooterProps) {
  return (
    <footer className={styles.footer}>
      <span>© 2026 Simbatech</span>
      <span className={styles.dot} aria-hidden="true">
        ·
      </span>
      <span>{rightText}</span>
    </footer>
  );
}
