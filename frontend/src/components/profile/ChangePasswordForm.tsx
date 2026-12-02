"use client";

import React, { useState } from "react";
import { AUTH_MESSAGES } from "@/constants/auth";
import { useAuth } from "@/hooks/useAuth";
import { AuthServiceError } from "@/services/auth.service";
import {
  evaluatePasswordStrength,
  validateRequired,
} from "@/utils/validation";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { useToast } from "@/components/ui/Toast";
import { FormActions } from "@/components/form/FormActions";
import { FormError } from "@/components/form/FormError";
import { FormField, useFormFieldContext } from "@/components/form/FormField";
import { FormLabel } from "@/components/form/FormLabel";
import { PasswordStrengthMeter } from "@/components/form/PasswordStrengthMeter";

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

export function ChangePasswordForm() {
  const { changePassword } = useAuth();
  const { showToast } = useToast();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
  }>({});
  const [banner, setBanner] = useState<{
    variant: "success" | "error";
    message: string;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);

    const nextErrors: {
      currentPassword?: string;
      newPassword?: string;
      confirmPassword?: string;
    } = {};

    const currentErr = validateRequired(
      currentPassword,
      AUTH_MESSAGES.REQUIRED_CURRENT_PASSWORD
    );
    if (currentErr) nextErrors.currentPassword = currentErr;

    const strength = evaluatePasswordStrength(newPassword);
    if (!strength.isAcceptable) {
      nextErrors.newPassword = AUTH_MESSAGES.WEAK_PASSWORD;
    }

    if (!confirmPassword || newPassword !== confirmPassword) {
      nextErrors.confirmPassword = AUTH_MESSAGES.PASSWORDS_MISMATCH;
    }

    if (
      nextErrors.currentPassword ||
      nextErrors.newPassword ||
      nextErrors.confirmPassword
    ) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setIsSaving(true);

    try {
      const result = await changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setBanner({ variant: "success", message: result.message });
      showToast(result.message, "success");
    } catch (err) {
      if (err instanceof AuthServiceError) {
        if (err.fieldErrors) {
          setFieldErrors(err.fieldErrors);
        }
        setBanner({ variant: "error", message: err.message });
      } else {
        setBanner({ variant: "error", message: AUTH_MESSAGES.GENERIC_ERROR });
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: "var(--space-6)" }}>
        <h2
          style={{
            margin: 0,
            fontSize: "var(--text-section-size)",
            fontWeight: 700,
            lineHeight: "var(--text-section-lh)",
            letterSpacing: "-0.015em",
            color: "var(--color-text-heading)",
          }}
        >
          Change password
        </h2>
        <p
          style={{
            margin: "6px 0 0",
            fontSize: "var(--text-body-size)",
            color: "var(--color-text-secondary)",
          }}
        >
          Keep your account secure with a strong, unique password.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        style={{ display: "flex", flexDirection: "column", gap: "18px" }}
      >
        {banner && <Alert variant={banner.variant}>{banner.message}</Alert>}

        <FormField error={fieldErrors.currentPassword}>
          <FormLabel>Current password</FormLabel>
          <BoundPasswordInput
            name="currentPassword"
            autoComplete="current-password"
            placeholder="Enter current password"
            value={currentPassword}
            disabled={isSaving}
            onChange={(e) => {
              setCurrentPassword(e.target.value);
              if (fieldErrors.currentPassword) {
                setFieldErrors((prev) => ({
                  ...prev,
                  currentPassword: undefined,
                }));
              }
              if (banner) setBanner(null);
            }}
          />
          <FormError>{fieldErrors.currentPassword}</FormError>
        </FormField>

        <FormField error={fieldErrors.newPassword}>
          <FormLabel>New password</FormLabel>
          <BoundPasswordInput
            name="newPassword"
            autoComplete="new-password"
            placeholder="Create a new password"
            value={newPassword}
            disabled={isSaving}
            onChange={(e) => {
              setNewPassword(e.target.value);
              if (fieldErrors.newPassword) {
                setFieldErrors((prev) => ({ ...prev, newPassword: undefined }));
              }
              if (banner) setBanner(null);
            }}
          />
          <FormError>{fieldErrors.newPassword}</FormError>
          <PasswordStrengthMeter password={newPassword} />
        </FormField>

        <FormField error={fieldErrors.confirmPassword}>
          <FormLabel>Confirm new password</FormLabel>
          <BoundPasswordInput
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Re-enter your new password"
            value={confirmPassword}
            disabled={isSaving}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (fieldErrors.confirmPassword) {
                setFieldErrors((prev) => ({
                  ...prev,
                  confirmPassword: undefined,
                }));
              }
              if (banner) setBanner(null);
            }}
          />
          <FormError>{fieldErrors.confirmPassword}</FormError>
        </FormField>

        <FormActions>
          <Button
            type="submit"
            variant="primary"
            fullWidth
            loading={isSaving}
            loadingText="Saving password..."
          >
            Save password
          </Button>
        </FormActions>

        <p
          style={{
            margin: "-2px 0 0",
            fontSize: "var(--text-caption-size)",
            color: "var(--color-text-muted)",
          }}
        >
          For your security, don&apos;t share your password with anyone.
        </p>
      </form>
    </div>
  );
}
