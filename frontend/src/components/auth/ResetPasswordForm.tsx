"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AUTH_MESSAGES, AUTH_ROUTES } from "@/constants/auth";
import { DEMO_VALID_RESET_TOKEN } from "@/data/demo/auth/password";
import { useAuth } from "@/hooks/useAuth";
import { AuthServiceError } from "@/services/auth.service";
import { evaluatePasswordStrength } from "@/utils/validation";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { useToast } from "@/components/ui/Toast";
import { FormActions } from "@/components/form/FormActions";
import { FormError } from "@/components/form/FormError";
import { FormField, useFormFieldContext } from "@/components/form/FormField";
import { FormLabel } from "@/components/form/FormLabel";
import { PasswordStrengthMeter } from "@/components/form/PasswordStrengthMeter";
import { AuthCard } from "./AuthCard";
import { AuthHeader } from "./AuthHeader";

function BoundPasswordInput(props: React.ComponentProps<typeof PasswordInput>) {
  const ctx = useFormFieldContext();
  return (
    <PasswordInput
      id={ctx?.inputId}
      aria-describedby={ctx?.hasError ? ctx.errorId : undefined}
      hasError={ctx?.hasError}
      {...props}
    />
  );
}

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { resetPassword } = useAuth();
  const { showToast } = useToast();

  const token = searchParams.get("token") ?? DEMO_VALID_RESET_TOKEN;
  const emailParam = searchParams.get("email") ?? undefined;

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    newPassword?: string;
    confirmPassword?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResetDone, setIsResetDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const strength = evaluatePasswordStrength(newPassword);
    const nextErrors: { newPassword?: string; confirmPassword?: string } = {};

    if (!strength.isAcceptable) {
      nextErrors.newPassword = AUTH_MESSAGES.WEAK_PASSWORD;
    }
    if (!confirmPassword || newPassword !== confirmPassword) {
      nextErrors.confirmPassword = AUTH_MESSAGES.PASSWORDS_MISMATCH;
    }

    if (nextErrors.newPassword || nextErrors.confirmPassword) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await resetPassword(
        { token, newPassword, confirmPassword },
        emailParam
      );
      setIsResetDone(true);
      showToast("Your password has been reset.", "success");
    } catch (err) {
      if (err instanceof AuthServiceError) {
        if (err.fieldErrors) {
          setFieldErrors(err.fieldErrors);
        } else {
          setFormError(err.message);
        }
      } else {
        setFormError(AUTH_MESSAGES.GENERIC_ERROR);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isResetDone) {
    return (
      <AuthCard>
        <AuthHeader
          title="Password reset"
          subtitle="Your password has been updated. You can now sign in with your new password."
        />

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <Alert variant="success">{AUTH_MESSAGES.PASSWORD_RESET_READY}</Alert>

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
        title="Create a new password"
        subtitle="Choose a strong password you haven't used before."
      />

      <form
        onSubmit={handleSubmit}
        noValidate
        style={{ display: "flex", flexDirection: "column", gap: "18px" }}
      >
        {formError && (
          <Alert variant="error">
            <div>{formError}</div>
            <div style={{ marginTop: "6px" }}>
              <Link
                href={AUTH_ROUTES.FORGOT_PASSWORD}
                style={{ fontWeight: 600 }}
              >
                Request a new reset link →
              </Link>
            </div>
          </Alert>
        )}

        <FormField error={fieldErrors.newPassword}>
          <FormLabel>New password</FormLabel>
          <BoundPasswordInput
            name="newPassword"
            autoComplete="new-password"
            placeholder="Create a strong password"
            value={newPassword}
            disabled={isSubmitting}
            onChange={(e) => {
              setNewPassword(e.target.value);
              if (fieldErrors.newPassword) {
                setFieldErrors((prev) => ({ ...prev, newPassword: undefined }));
              }
            }}
          />
          <FormError>{fieldErrors.newPassword}</FormError>
          <PasswordStrengthMeter password={newPassword} />
        </FormField>

        <FormField error={fieldErrors.confirmPassword}>
          <FormLabel>Confirm password</FormLabel>
          <BoundPasswordInput
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Re-enter your new password"
            value={confirmPassword}
            disabled={isSubmitting}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (fieldErrors.confirmPassword) {
                setFieldErrors((prev) => ({
                  ...prev,
                  confirmPassword: undefined,
                }));
              }
            }}
          />
          <FormError>{fieldErrors.confirmPassword}</FormError>
        </FormField>

        <FormActions>
          <Button
            type="submit"
            variant="primary"
            fullWidth
            loading={isSubmitting}
            loadingText="Resetting password..."
          >
            Reset Password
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
