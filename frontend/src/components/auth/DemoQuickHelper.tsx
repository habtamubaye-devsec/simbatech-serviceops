"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AUTH_ROUTES, DEMO_MODE } from "@/constants/auth";
import { CUSTOMER_ROUTES } from "@/constants/customer";
import { ORGANIZATION_ROUTES } from "@/constants/organization";
import { PLATFORM_ROUTES } from "@/constants/platform";
import { DEMO_DEFAULT_PASSPHRASE } from "@/data/demo/auth/users";
import {
  DEMO_EXPIRED_VERIFICATION_CODE,
  DEMO_VALID_VERIFICATION_CODE,
} from "@/data/demo/auth/verification";
import { DEMO_EXPIRED_RESET_TOKEN, DEMO_VALID_RESET_TOKEN } from "@/data/demo/auth/password";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";

export function DemoQuickHelper() {
  const [open, setOpen] = useState(false);

  if (!DEMO_MODE) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={{
          position: "fixed",
          right: "16px",
          bottom: "16px",
          zIndex: 50,
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          height: "34px",
          padding: "0 12px",
          borderRadius: "9999px",
          border: "1px solid var(--color-border)",
          backgroundColor: "var(--color-surface)",
          color: "var(--color-primary)",
          fontSize: "12px",
          fontWeight: 600,
          boxShadow: "0 4px 14px rgba(15, 41, 66, 0.12)",
          cursor: "pointer",
        }}
      >
        <span
          aria-hidden="true"
          style={{
            width: "7px",
            height: "7px",
            borderRadius: "9999px",
            backgroundColor: "var(--color-success)",
          }}
        />
        Demo Guide
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Phase 1 Demo Scenarios"
        description="Interactive test accounts and routes when DEMO_MODE is active."
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px",
            fontSize: "13px",
            color: "var(--color-text-secondary)",
          }}
        >
          <div
            style={{
              padding: "12px",
              borderRadius: "6px",
              backgroundColor: "var(--color-bg)",
              border: "1px solid var(--color-border-subtle)",
            }}
          >
            <div style={{ fontWeight: 600, color: "var(--color-text-heading)", marginBottom: "6px" }}>
              Demo Accounts (Password: <code>{DEMO_DEFAULT_PASSPHRASE}</code>)
            </div>
            <ul style={{ margin: 0, paddingLeft: "18px", lineHeight: 1.7 }}>
              <li>
                <strong>Amara Okafor</strong>: <code>amara.okafor@simbatech.com</code>{" "}
                <Badge variant="success">Platform Super Admin → Phase 2</Badge>
              </li>
              <li>
                <strong>Daniel Kim</strong>: <code>daniel.kim@simbatech.com</code>{" "}
                <Badge variant="success">Platform Super Admin</Badge>
              </li>
              <li>
                <strong>Alex Morgan</strong>: <code>alex.morgan@simbatech.com</code> (Manager → Organization Workspace)
              </li>
              <li>
                <strong>Abebe Kebede</strong>: <code>abebe@simbatech.com</code>{" "}
                <Badge variant="success">Owner → Organization Workspace</Badge>
              </li>
              <li>
                <strong>Sara Mekonnen</strong>: <code>sara@simbatech.com</code>{" "}
                <Badge variant="accent">Unverified → AUTH-04 (Read-only Tech once verified)</Badge>
              </li>
              <li>
                <strong>Dawit Tadesse</strong>: <code>dawit@simbatech.com</code>{" "}
                <Badge variant="error">Restricted → AUTH-05</Badge>
              </li>
            </ul>
          </div>

          <div
            style={{
              padding: "12px",
              borderRadius: "6px",
              backgroundColor: "var(--color-bg)",
              border: "1px solid var(--color-border-subtle)",
            }}
          >
            <div style={{ fontWeight: 600, color: "var(--color-text-heading)", marginBottom: "6px" }}>
              Verification & Reset Tokens
            </div>
            <ul style={{ margin: 0, paddingLeft: "18px", lineHeight: 1.7 }}>
              <li>
                Valid Verification Code: <code>{DEMO_VALID_VERIFICATION_CODE}</code>
              </li>
              <li>
                Expired Verification Code: <code>{DEMO_EXPIRED_VERIFICATION_CODE}</code>
              </li>
              <li>
                Expired Reset Token:{" "}
                <Link
                  href={`${AUTH_ROUTES.RESET_PASSWORD}?token=${DEMO_EXPIRED_RESET_TOKEN}`}
                  onClick={() => setOpen(false)}
                >
                  Open expired reset link
                </Link>
              </li>
              <li>
                Valid Reset Token:{" "}
                <Link
                  href={`${AUTH_ROUTES.RESET_PASSWORD}?token=${DEMO_VALID_RESET_TOKEN}&email=alex.morgan@simbatech.com`}
                  onClick={() => setOpen(false)}
                >
                  Open valid reset link
                </Link>
              </li>
            </ul>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", paddingTop: "4px" }}>
            {[
              { label: "Login", href: AUTH_ROUTES.LOGIN },
              { label: "Forgot Password", href: AUTH_ROUTES.FORGOT_PASSWORD },
              { label: "Reset Password", href: AUTH_ROUTES.RESET_PASSWORD },
              { label: "Verify Email", href: AUTH_ROUTES.VERIFY_EMAIL },
              { label: "Access Denied", href: AUTH_ROUTES.ACCESS_DENIED },
              { label: "Account Profile", href: AUTH_ROUTES.PROFILE },
              { label: "Change Password", href: AUTH_ROUTES.CHANGE_PASSWORD },
              { label: "Platform Dashboard", href: PLATFORM_ROUTES.DASHBOARD },
              { label: "Organizations", href: PLATFORM_ROUTES.ORGANIZATIONS },
              { label: "Platform Users", href: PLATFORM_ROUTES.USERS },
              { label: "Platform Settings", href: PLATFORM_ROUTES.SETTINGS },
              { label: "Audit Logs", href: PLATFORM_ROUTES.AUDIT_LOGS },
              { label: "Security Events", href: PLATFORM_ROUTES.SECURITY_EVENTS },
              { label: "Org Dashboard", href: ORGANIZATION_ROUTES.DASHBOARD },
              { label: "Org Profile", href: ORGANIZATION_ROUTES.PROFILE },
              { label: "Org Settings", href: ORGANIZATION_ROUTES.SETTINGS },
              { label: "Service Categories", href: ORGANIZATION_ROUTES.CATEGORIES },
              { label: "Priority Settings", href: ORGANIZATION_ROUTES.PRIORITIES },
              { label: "Working Schedule", href: ORGANIZATION_ROUTES.SCHEDULE },
              { label: "Customers", href: CUSTOMER_ROUTES.LIST },
              { label: "Create Customer", href: CUSTOMER_ROUTES.CREATE },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                style={{
                  padding: "6px 10px",
                  borderRadius: "6px",
                  border: "1px solid var(--color-border)",
                  backgroundColor: "var(--color-surface)",
                  fontSize: "12px",
                  fontWeight: 500,
                }}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </Modal>
    </>
  );
}
