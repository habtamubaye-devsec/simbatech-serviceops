"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AUTH_MESSAGES,
  AUTH_ROUTES,
  DEMO_MODE,
  RESEND_COOLDOWN_SECONDS,
} from "@/constants/auth";
import { DEMO_VALID_RESET_TOKEN } from "@/data/demo/auth/password";
import { useAuth } from "@/hooks/useAuth";
import { AuthServiceError } from "@/services/auth.service";
import { validateEmail } from "@/utils/validation";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { FormActions } from "@/components/form/FormActions";
import { FormError } from "@/components/form/FormError";
import { FormField, useFormFieldContext } from "@/components/form/FormField";
import { FormLabel } from "@/components/form/FormLabel";
import { AuthCard } from "./AuthCard";
import { AuthHeader } from "./AuthHeader";

function BoundEmailInput(props: React.ComponentProps<typeof Input>) {
  const ctx = useFormFieldContext();
  return (
    <Input
      id={ctx?.inputId}
      aria-describedby={ctx?.hasError ? ctx.errorId : undefined}
      hasError={ctx?.hasError}
      {...props}
    />
  );
}

export function ForgotPasswordForm() {
  const { requestPasswordReset } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sentToEmail, setSentToEmail] = useState<string | null>(null);
  const [expiresInMinutes, setExpiresInMinutes] = useState(30);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const submitResetRequest = async (targetEmail: string) => {
    setFormError(null);
    setIsSubmitting(true);
    try {
      const result = await requestPasswordReset({ email: targetEmail });
      setSentToEmail(result.email);
      setExpiresInMinutes(result.expiresInMinutes);
      setCooldown(RESEND_COOLDOWN_SECONDS);
      showToast("Password reset instructions sent.", "success");
    } catch (err) {
      if (err instanceof AuthServiceError) {
        setFormError(err.message);
      } else {
        setFormError(AUTH_MESSAGES.GENERIC_ERROR);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateEmail(email);
    if (err) {
      setEmailError(err);
      return;
    }
    setEmailError(undefined);
    await submitResetRequest(email.trim());
  };

  if (sentToEmail) {
    return (
      <AuthCard>
        <AuthHeader
          title="Check your inbox"
          subtitle={
            <>
              If an account exists for{" "}
              <strong style={{ color: "var(--color-text-primary)" }}>
                {sentToEmail}
              </strong>
              , you&apos;ll receive a password reset link shortly.
            </>
          }
        />

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <Alert variant="success">
            Reset link sent. Check your spam folder too.
          </Alert>

          {formError && <Alert variant="error">{formError}</Alert>}

          <p
            style={{
              margin: 0,
              fontSize: "var(--text-label-size)",
              color: "var(--color-text-secondary)",
              lineHeight: 1.5,
            }}
          >
            The link expires in {expiresInMinutes} minutes. You can request
            another if needed.
          </p>

          <FormActions>
            <Button
              type="button"
              variant="secondary"
              fullWidth
              loading={isSubmitting}
              loadingText="Resending link..."
              disabled={cooldown > 0}
              onClick={() => submitResetRequest(sentToEmail)}
            >
              {cooldown > 0
                ? `Resend Reset Link (${cooldown}s)`
                : "Resend Reset Link"}
            </Button>
          </FormActions>

          {DEMO_MODE && (
            <p
              style={{
                margin: 0,
                fontSize: "var(--text-caption-size)",
                color: "var(--color-text-muted)",
              }}
            >
              Demo mode:{" "}
              <Link
                href={`${AUTH_ROUTES.RESET_PASSWORD}?token=${DEMO_VALID_RESET_TOKEN}&email=${encodeURIComponent(
                  sentToEmail
                )}`}
              >
                Open simulated reset password link →
              </Link>
            </p>
          )}

          <div>
            <Link
              href={AUTH_ROUTES.LOGIN}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "var(--text-label-size)",
                fontWeight: 600,
              }}
            >
              <span aria-hidden="true">←</span>
              <span>Back to login</span>
            </Link>
          </div>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      <AuthHeader
        title="Forgot your password?"
        subtitle="Enter your work email. We'll send you a link to reset your password."
      />

      <form
        onSubmit={handleSubmit}
        noValidate
        style={{ display: "flex", flexDirection: "column", gap: "18px" }}
      >
        {formError && <Alert variant="error">{formError}</Alert>}

        <FormField error={emailError}>
          <FormLabel>Email address</FormLabel>
          <BoundEmailInput
            type="email"
            name="email"
            autoComplete="email"
            placeholder="alex.morgan@simbatech.com"
            value={email}
            disabled={isSubmitting}
            onChange={(e) => {
              setEmail(e.target.value);
              if (emailError) setEmailError(undefined);
              if (formError) setFormError(null);
            }}
          />
          <FormError>{emailError}</FormError>
        </FormField>

        <FormActions>
          <Button
            type="submit"
            variant="primary"
            fullWidth
            loading={isSubmitting}
            loadingText="Sending reset link..."
          >
            Send Reset Link
          </Button>
        </FormActions>

        <div>
          <Link
            href={AUTH_ROUTES.LOGIN}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              fontSize: "var(--text-label-size)",
              fontWeight: 600,
            }}
          >
            <span aria-hidden="true">←</span>
            <span>Back to login</span>
          </Link>
        </div>
      </form>
    </AuthCard>
  );
}
