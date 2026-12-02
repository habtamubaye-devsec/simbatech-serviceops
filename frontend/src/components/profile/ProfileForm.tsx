"use client";

import React, { useState } from "react";
import { AUTH_MESSAGES } from "@/constants/auth";
import { useAuth } from "@/hooks/useAuth";
import { AuthServiceError } from "@/services/auth.service";
import {
  validateEmail,
  validatePhoneNumber,
  validateRequired,
} from "@/utils/validation";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { FormActions } from "@/components/form/FormActions";
import { FormError } from "@/components/form/FormError";
import { FormField, useFormFieldContext } from "@/components/form/FormField";
import { FormLabel } from "@/components/form/FormLabel";

function BoundInput(props: React.ComponentProps<typeof Input>) {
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

export function ProfileForm() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber ?? "");
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    phoneNumber?: string;
  }>({});
  const [banner, setBanner] = useState<{
    variant: "success" | "error";
    message: string;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);

    const nextErrors = {
      fullName: validateRequired(fullName, AUTH_MESSAGES.REQUIRED_FULL_NAME),
      email: validateEmail(email),
      phoneNumber: validatePhoneNumber(phoneNumber),
    };

    if (nextErrors.fullName || nextErrors.email || nextErrors.phoneNumber) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setIsSaving(true);

    try {
      const result = await updateProfile({
        fullName: fullName.trim(),
        email: email.trim(),
        phoneNumber: phoneNumber.trim(),
      });
      setBanner({ variant: "success", message: result.message });
      showToast(result.message, "success");
    } catch (err) {
      if (err instanceof AuthServiceError) {
        if (err.fieldErrors) {
          setFieldErrors(err.fieldErrors);
        }
        setBanner({ variant: "error", message: err.message });
      } else {
        setBanner({
          variant: "error",
          message: AUTH_MESSAGES.PROFILE_SAVE_ERROR,
        });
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
          Personal information
        </h2>
        <p
          style={{
            margin: "6px 0 0",
            fontSize: "var(--text-body-size)",
            color: "var(--color-text-secondary)",
          }}
        >
          Keep your contact details up to date.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        style={{ display: "flex", flexDirection: "column", gap: "18px" }}
      >
        {banner && <Alert variant={banner.variant}>{banner.message}</Alert>}

        <FormField error={fieldErrors.fullName}>
          <FormLabel>Full name</FormLabel>
          <BoundInput
            type="text"
            name="fullName"
            autoComplete="name"
            placeholder="Alex Morgan"
            value={fullName}
            disabled={isSaving}
            onChange={(e) => {
              setFullName(e.target.value);
              if (fieldErrors.fullName) {
                setFieldErrors((prev) => ({ ...prev, fullName: undefined }));
              }
              if (banner) setBanner(null);
            }}
          />
          <FormError>{fieldErrors.fullName}</FormError>
        </FormField>

        <FormField error={fieldErrors.email}>
          <FormLabel>Email address</FormLabel>
          <BoundInput
            type="email"
            name="email"
            autoComplete="email"
            placeholder="alex.morgan@simbatech.com"
            value={email}
            disabled={isSaving}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }
              if (banner) setBanner(null);
            }}
          />
          <FormError>{fieldErrors.email}</FormError>
        </FormField>

        <FormField error={fieldErrors.phoneNumber}>
          <FormLabel>Phone number</FormLabel>
          <BoundInput
            type="tel"
            name="phoneNumber"
            autoComplete="tel"
            placeholder="+1 (415) 555-0128"
            value={phoneNumber}
            disabled={isSaving}
            onChange={(e) => {
              setPhoneNumber(e.target.value);
              if (fieldErrors.phoneNumber) {
                setFieldErrors((prev) => ({ ...prev, phoneNumber: undefined }));
              }
              if (banner) setBanner(null);
            }}
          />
          <FormError>{fieldErrors.phoneNumber}</FormError>
        </FormField>

        <FormField>
          <FormLabel>Assigned role</FormLabel>
          <BoundInput
            type="text"
            name="role"
            value={user?.role ?? ""}
            disabled
            readOnly
          />
        </FormField>

        <FormField>
          <FormLabel>Organization</FormLabel>
          <BoundInput
            type="text"
            name="organization"
            value={user?.organization ?? ""}
            disabled
            readOnly
          />
        </FormField>

        <p
          style={{
            margin: "-4px 0 0",
            fontSize: "var(--text-caption-size)",
            color: "var(--color-text-muted)",
          }}
        >
          Role and organization are managed by your administrator.
        </p>

        <FormActions>
          <Button
            type="submit"
            variant="primary"
            fullWidth
            loading={isSaving}
            loadingText="Saving changes..."
          >
            Save changes
          </Button>
        </FormActions>
      </form>
    </div>
  );
}
