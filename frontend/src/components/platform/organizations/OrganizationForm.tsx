"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PLATFORM_MESSAGES, PLATFORM_ROUTES } from "@/constants/platform";
import { useAuth } from "@/hooks/useAuth";
import {
  organizationService,
  PlatformServiceError,
} from "@/services/organization.service";
import type { PlatformOrganization } from "@/types/platform";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { FormError } from "@/components/form/FormError";
import { FormField, useFormFieldContext } from "@/components/form/FormField";
import { FormHelperText } from "@/components/form/FormHelperText";
import { FormLabel } from "@/components/form/FormLabel";
import { PageHeader } from "@/components/platform/PageHeader";
import styles from "./OrganizationLayouts.module.css";

function BoundOrgInput(props: React.ComponentProps<typeof Input>) {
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

export interface OrganizationFormProps {
  mode: "create" | "edit";
  organization?: PlatformOrganization;
}

export function OrganizationForm({ mode, organization }: OrganizationFormProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(organization?.name ?? "");
  const [fieldError, setFieldError] = useState<string | undefined>(undefined);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [savedOrg, setSavedOrg] = useState<PlatformOrganization | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isCreate = mode === "create";

  const validateName = (value: string): string | undefined => {
    const trimmed = value.trim();
    if (!trimmed) return PLATFORM_MESSAGES.ORG_NAME_REQUIRED;
    if (trimmed.length < 2) return PLATFORM_MESSAGES.ORG_NAME_MIN;
    return undefined;
  };

  const performSubmit = async () => {
    setSubmitError(null);
    const err = validateName(name);
    if (err) {
      setFieldError(err);
      return;
    }

    setFieldError(undefined);
    setIsSubmitting(true);

    const actor = user
      ? { fullName: user.fullName, email: user.email }
      : undefined;

    try {
      if (isCreate) {
        const created = await organizationService.createOrganization(
          { name: name.trim() },
          actor
        );
        setSavedOrg(created);
        showToast(PLATFORM_MESSAGES.ORG_CREATED, "success");
      } else if (organization) {
        const updated = await organizationService.updateOrganization(
          organization.id,
          { name: name.trim() },
          actor
        );
        setSavedOrg(updated);
        showToast(PLATFORM_MESSAGES.ORG_UPDATED, "success");
      }
    } catch (errResponse) {
      if (errResponse instanceof PlatformServiceError) {
        if (errResponse.code === "VALIDATION_ERROR") {
          setFieldError(errResponse.message);
        } else {
          setSubmitError(errResponse.message);
        }
      } else {
        setSubmitError(
          isCreate
            ? PLATFORM_MESSAGES.ORG_CREATE_ERROR
            : PLATFORM_MESSAGES.ORG_UPDATE_ERROR
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performSubmit();
  };

  const cancelHref =
    !isCreate && organization
      ? PLATFORM_ROUTES.ORGANIZATION_DETAILS(organization.id)
      : PLATFORM_ROUTES.ORGANIZATIONS;

  const formCard = (
    <Card padding="lg">
      <div
        style={{
          paddingBottom: "18px",
          marginBottom: "20px",
          borderBottom: "1px solid var(--color-border-subtle)",
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: "16px",
            fontWeight: 700,
            color: "var(--color-text-heading)",
          }}
        >
          Organization information
        </h2>
        <p
          style={{
            margin: "6px 0 0",
            fontSize: "var(--text-label-size)",
            color: "var(--color-text-secondary)",
          }}
        >
          {isCreate
            ? "Use the name your team will recognize in the platform workspace."
            : `${organization?.name} · ${organization?.code}`}
        </p>
      </div>

      {savedOrg ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <Alert variant="success">
            {isCreate
              ? PLATFORM_MESSAGES.ORG_CREATED
              : PLATFORM_MESSAGES.ORG_UPDATED}
          </Alert>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            <Button
              type="button"
              variant="secondary"
              size="compact"
              onClick={() =>
                router.push(PLATFORM_ROUTES.ORGANIZATION_DETAILS(savedOrg.id))
              }
            >
              View organization
            </Button>
            <Link
              href={PLATFORM_ROUTES.ORGANIZATIONS}
              style={{ textDecoration: "none" }}
            >
              <Button type="button" variant="ghost" size="compact">
                Back to organizations
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          style={{ display: "flex", flexDirection: "column", gap: "18px" }}
        >
          {submitError && (
            <Alert variant="error">
              <div>{submitError}</div>
              <div style={{ marginTop: "10px" }}>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={performSubmit}
                  loading={isSubmitting}
                >
                  Try again
                </Button>
              </div>
            </Alert>
          )}

          <FormField error={fieldError}>
            <FormLabel required>Organization name</FormLabel>
            <BoundOrgInput
              type="text"
              name="organizationName"
              placeholder="Meridian Field Services"
              value={name}
              disabled={isSubmitting}
              onChange={(e) => {
                setName(e.target.value);
                if (fieldError) setFieldError(undefined);
                if (submitError) setSubmitError(null);
              }}
            />
            {fieldError ? (
              <FormError>{fieldError}</FormError>
            ) : (
              <FormHelperText>
                {isCreate
                  ? "This name identifies the organization across the platform."
                  : "Changes apply to the organization's platform record."}
              </FormHelperText>
            )}
          </FormField>

          <div
            style={{
              paddingTop: "16px",
              borderTop: "1px solid var(--color-border-subtle)",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <Button
              type="submit"
              variant="primary"
              size="compact"
              loading={isSubmitting}
              loadingText={isCreate ? "Creating..." : "Saving..."}
            >
              {isCreate ? "Create organization" : "Save changes"}
            </Button>
            <Link href={cancelHref} style={{ textDecoration: "none" }}>
              <Button
                type="button"
                variant="secondary"
                size="compact"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      )}
    </Card>
  );

  return (
    <div>
      <PageHeader
        eyebrow="PLATFORM WORKSPACE / ORGANIZATIONS"
        title={isCreate ? "Create organization" : "Edit organization"}
        description={
          isCreate
            ? "Register a new customer organization on the platform."
            : "Update the organization information below."
        }
      />

      {isCreate ? (
        <div className={styles.twoColGrid}>
          {formCard}
          <Card padding="md">
            <h3
              style={{
                margin: 0,
                fontSize: "15px",
                fontWeight: 700,
                color: "var(--color-text-heading)",
              }}
            >
              A new organization
            </h3>
            <p
              style={{
                margin: "8px 0 16px",
                fontSize: "var(--text-label-size)",
                color: "var(--color-text-secondary)",
                lineHeight: 1.55,
              }}
            >
              You are registering a customer tenant, not a platform
              administration user.
            </p>
            <div
              style={{
                paddingTop: "14px",
                borderTop: "1px solid var(--color-border-subtle)",
              }}
            >
              <div
                style={{
                  fontSize: "var(--text-caption-size)",
                  fontWeight: 600,
                  color: "var(--color-accent)",
                }}
              >
                Platform scope
              </div>
              <p
                style={{
                  margin: "4px 0 0",
                  fontSize: "var(--text-caption-size)",
                  color: "var(--color-text-muted)",
                  lineHeight: 1.5,
                }}
              >
                Organizations remain separate from this platform workspace.
              </p>
            </div>
          </Card>
        </div>
      ) : (
        <div className={styles.editWrap}>{formCard}</div>
      )}
    </div>
  );
}
