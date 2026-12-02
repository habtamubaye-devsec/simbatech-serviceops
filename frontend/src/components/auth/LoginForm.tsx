"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AUTH_MESSAGES, AUTH_ROUTES } from "@/constants/auth";
import { ORGANIZATION_ROUTES } from "@/constants/organization";
import {
  PLATFORM_ROUTES,
  PLATFORM_SUPER_ADMIN_ROLE,
} from "@/constants/platform";
import { getOrganizationPermissions } from "@/utils/permissions";
import { useAuth } from "@/hooks/useAuth";
import { AuthServiceError } from "@/services/auth.service";
import { validateEmail, validateRequired } from "@/utils/validation";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { useToast } from "@/components/ui/Toast";
import { FormActions } from "@/components/form/FormActions";
import { FormError } from "@/components/form/FormError";
import { FormField, useFormFieldContext } from "@/components/form/FormField";
import { FormLabel } from "@/components/form/FormLabel";
import { AuthCard } from "./AuthCard";
import { AuthHeader } from "./AuthHeader";

function FieldEmailInput(
  props: React.ComponentProps<typeof Input>
) {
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

function FieldPasswordInput(
  props: React.ComponentProps<typeof PasswordInput>
) {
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

export function LoginForm() {
  const router = useRouter();
  const { login, status, error: authError, clearError } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const displayError =
    formError ??
    (status === "session_expired"
      ? AUTH_MESSAGES.SESSION_EXPIRED
      : authError);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setFormError(null);

    const emailErr = validateEmail(email);
    const passwordErr = validateRequired(
      password,
      AUTH_MESSAGES.REQUIRED_PASSWORD
    );

    if (emailErr || passwordErr) {
      setFieldErrors({ email: emailErr, password: passwordErr });
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const result = await login({
        email: email.trim(),
        password,
        rememberMe,
      });

      if (result.status === "verification_required") {
        showToast("Please verify your email to continue.", "info");
        router.push(AUTH_ROUTES.VERIFY_EMAIL);
        return;
      }

      if (result.status === "unauthorized") {
        router.push(AUTH_ROUTES.ACCESS_DENIED);
        return;
      }

      showToast("Signed in to Simbatech ServiceOps.", "success");
      const orgPerms = getOrganizationPermissions(
        result.session?.user.role,
        result.session?.user.hasRestrictedAccess
      );
      if (result.session?.user.role === PLATFORM_SUPER_ADMIN_ROLE) {
        router.push(PLATFORM_ROUTES.DASHBOARD);
      } else if (orgPerms.canAccessWorkspace) {
        router.push(ORGANIZATION_ROUTES.DASHBOARD);
      } else {
        router.push(AUTH_ROUTES.PROFILE);
      }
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

  return (
    <AuthCard>
      <AuthHeader
        title="Welcome back"
        subtitle="Sign in to your Simbatech ServiceOps account."
      />

      <form
        onSubmit={handleSubmit}
        noValidate
        style={{ display: "flex", flexDirection: "column", gap: "18px" }}
      >
        {displayError && <Alert variant="error">{displayError}</Alert>}

        <FormField error={fieldErrors.email}>
          <FormLabel>Email address</FormLabel>
          <FieldEmailInput
            type="email"
            name="email"
            autoComplete="email"
            placeholder="alex.morgan@simbatech.com"
            value={email}
            disabled={isSubmitting}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }
              if (formError) setFormError(null);
            }}
          />
          <FormError>{fieldErrors.email}</FormError>
        </FormField>

        <FormField error={fieldErrors.password}>
          <FormLabel>Password</FormLabel>
          <FieldPasswordInput
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            disabled={isSubmitting}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }
              if (formError) setFormError(null);
            }}
          />
          <FormError>{fieldErrors.password}</FormError>
        </FormField>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            marginTop: "-4px",
          }}
        >
          <Checkbox
            label="Remember me"
            checked={rememberMe}
            disabled={isSubmitting}
            onChange={(e) => setRememberMe(e.target.checked)}
          />
          <Link
            href={AUTH_ROUTES.FORGOT_PASSWORD}
            style={{
              fontSize: "var(--text-label-size)",
              fontWeight: 600,
              color: "var(--color-accent)",
            }}
          >
            Forgot password?
          </Link>
        </div>

        <FormActions>
          <Button
            type="submit"
            variant="primary"
            fullWidth
            loading={isSubmitting}
            loadingText="Signing in..."
          >
            Sign In
          </Button>
        </FormActions>

        <p
          style={{
            margin: "-2px 0 0",
            fontSize: "var(--text-caption-size)",
            color: "var(--color-text-muted)",
          }}
        >
          Use the account provided by your administrator.
        </p>
      </form>
    </AuthCard>
  );
}
