"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AUTH_MESSAGES,
  AUTH_ROUTES,
  DEMO_MODE,
  RESEND_COOLDOWN_SECONDS,
} from "@/constants/auth";
import { DEMO_VALID_VERIFICATION_CODE } from "@/data/demo/auth/verification";
import { useAuth } from "@/hooks/useAuth";
import { AuthServiceError } from "@/services/auth.service";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { IconBadge } from "@/components/ui/IconBadge";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { FormActions } from "@/components/form/FormActions";
import { FormError } from "@/components/form/FormError";
import { FormField, useFormFieldContext } from "@/components/form/FormField";
import { FormHelperText } from "@/components/form/FormHelperText";
import { FormLabel } from "@/components/form/FormLabel";
import { AuthCard } from "./AuthCard";
import { AuthHeader } from "./AuthHeader";

function BoundCodeInput(props: React.ComponentProps<typeof Input>) {
  const ctx = useFormFieldContext();
  return (
    <Input
      id={ctx?.inputId}
      aria-describedby={ctx?.hasError ? ctx.errorId : ctx?.helperId}
      hasError={ctx?.hasError}
      {...props}
    />
  );
}

function EnvelopeIcon() {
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
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

export function EmailVerificationForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    pendingVerificationEmail,
    user,
    verifyEmail,
    resendVerificationEmail,
  } = useAuth();
  const { showToast } = useToast();

  const targetEmail =
    searchParams.get("email") ??
    pendingVerificationEmail ??
    user?.email ??
    "alex.morgan@simbatech.com";

  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | undefined>(undefined);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusVariant, setStatusVariant] = useState<"success" | "error">(
    "success"
  );
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [isVerified, setIsVerified] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    const trimmed = code.trim();
    if (!/^\d{6}$/.test(trimmed)) {
      setCodeError("Enter the 6-digit verification code.");
      return;
    }

    setCodeError(undefined);
    setIsVerifying(true);

    try {
      await verifyEmail({ email: targetEmail, code: trimmed });
      setIsVerified(true);
      showToast("Email verified successfully.", "success");
    } catch (err) {
      if (err instanceof AuthServiceError) {
        setStatusVariant("error");
        setStatusMessage(err.message);
      } else {
        setStatusVariant("error");
        setStatusMessage(AUTH_MESSAGES.GENERIC_ERROR);
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    setStatusMessage(null);
    setCodeError(undefined);
    setIsResending(true);

    try {
      const result = await resendVerificationEmail(targetEmail);
      setStatusVariant("success");
      setStatusMessage(result.message);
      setCooldown(result.cooldownSeconds || RESEND_COOLDOWN_SECONDS);
      showToast("Verification email sent.", "info");
    } catch (err) {
      setStatusVariant("error");
      setStatusMessage(
        err instanceof AuthServiceError
          ? err.message
          : AUTH_MESSAGES.GENERIC_ERROR
      );
    } finally {
      setIsResending(false);
    }
  };

  if (isVerified) {
    return (
      <AuthCard>
        <AuthHeader
          icon={
            <IconBadge variant="accent">
              <EnvelopeIcon />
            </IconBadge>
          }
          title="Email verified"
          subtitle="Your email address is confirmed. You're ready to sign in."
        />

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <Alert variant="success">{AUTH_MESSAGES.VERIFICATION_SUCCESS}</Alert>

          <FormActions>
            <Button
              type="button"
              variant="primary"
              fullWidth
              onClick={() => router.push(AUTH_ROUTES.LOGIN)}
            >
              Return to login
            </Button>
          </FormActions>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      <AuthHeader
        icon={
          <IconBadge variant="accent">
            <EnvelopeIcon />
          </IconBadge>
        }
        title="Verify your email"
        subtitle="One quick step to keep your account secure."
      />

      <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
        {statusMessage && <Alert variant={statusVariant}>{statusMessage}</Alert>}

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "6px",
            fontSize: "var(--text-body-size)",
            color: "var(--color-text-secondary)",
            lineHeight: 1.55,
          }}
        >
          <span>We sent a verification link and code to</span>
          <strong style={{ color: "var(--color-text-heading)" }}>
            {targetEmail}
          </strong>
          <span>
            Enter the 6-digit code below or open the link in your email to
            verify your account. If it&apos;s not in your inbox, check your spam
            folder.
          </span>
        </div>

        <form
          onSubmit={handleVerify}
          noValidate
          style={{ display: "flex", flexDirection: "column", gap: "16px" }}
        >
          <FormField error={codeError}>
            <FormLabel>Verification code</FormLabel>
            <BoundCodeInput
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="Enter 6-digit code"
              value={code}
              disabled={isVerifying || isResending}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                if (codeError) setCodeError(undefined);
                if (statusMessage && statusVariant === "error") {
                  setStatusMessage(null);
                }
              }}
            />
            {codeError ? (
              <FormError>{codeError}</FormError>
            ) : DEMO_MODE ? (
              <FormHelperText>
                Demo code: <code>{DEMO_VALID_VERIFICATION_CODE}</code> (or{" "}
                <code>000000</code> for expired state)
              </FormHelperText>
            ) : null}
          </FormField>

          <FormActions>
            <Button
              type="submit"
              variant="primary"
              fullWidth
              loading={isVerifying}
              loadingText="Verifying email..."
              disabled={isResending}
            >
              Verify Email
            </Button>

            <Button
              type="button"
              variant="secondary"
              fullWidth
              loading={isResending}
              loadingText="Sending verification email..."
              disabled={cooldown > 0 || isVerifying}
              onClick={handleResend}
            >
              {cooldown > 0
                ? `Email sent · Try again in ${cooldown}s`
                : "Resend verification email"}
            </Button>
          </FormActions>
        </form>

        <div>
          <Link
            href={AUTH_ROUTES.LOGIN}
            style={{
              fontSize: "var(--text-label-size)",
              fontWeight: 600,
            }}
          >
            Return to login
          </Link>
        </div>
      </div>
    </AuthCard>
  );
}
