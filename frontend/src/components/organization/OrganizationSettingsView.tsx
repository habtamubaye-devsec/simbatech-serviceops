"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  DATE_FORMAT_OPTIONS,
  ORGANIZATION_MESSAGES,
  ORGANIZATION_ROUTES,
  TIME_ZONE_OPTIONS,
} from "@/constants/organization";
import { useOrganizationContext } from "@/hooks/useOrganizationContext";
import { useOrganizationSettings } from "@/hooks/useOrganizationSettings";
import { OrganizationWorkspaceError } from "@/services/organization-workspace.service";
import type {
  DateFormatOption,
  OrganizationSettingsData,
} from "@/types/organization";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useToast } from "@/components/ui/Toast";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/common/Skeleton";
import { FormError } from "@/components/form/FormError";
import { FormField, useFormFieldContext } from "@/components/form/FormField";
import { FormHelperText } from "@/components/form/FormHelperText";
import { FormLabel } from "@/components/form/FormLabel";
import { PageHeader } from "@/components/platform/PageHeader";
import { SettingsSection } from "@/components/settings/SettingsSection";
import styles from "./OrganizationWorkspace.module.css";

function BoundInput(props: React.ComponentProps<typeof Input>) {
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

function OrganizationSettingsForm({
  initial,
  canEdit,
  onSaved,
}: {
  initial: OrganizationSettingsData;
  canEdit: boolean;
  onSaved: (saved: OrganizationSettingsData) => void;
}) {
  const { updateSettings } = useOrganizationSettings(initial.organizationId);
  const { setOrganizationName } = useOrganizationContext();
  const { showToast } = useToast();

  const [displayName, setDisplayName] = useState(initial.displayName);
  const [timeZone, setTimeZone] = useState(initial.timeZone);
  const [dateFormat, setDateFormat] = useState<DateFormatOption>(
    initial.dateFormat
  );

  const [fieldError, setFieldError] = useState<string | undefined>(undefined);
  const [banner, setBanner] = useState<{
    variant: "success" | "error";
    title: string;
    message: string;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const isDirty =
    displayName.trim() !== initial.displayName ||
    timeZone !== initial.timeZone ||
    dateFormat !== initial.dateFormat;

  const handleReset = () => {
    setDisplayName(initial.displayName);
    setTimeZone(initial.timeZone);
    setDateFormat(initial.dateFormat);
    setFieldError(undefined);
    setBanner(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    setBanner(null);

    if (!displayName.trim()) {
      setFieldError("Enter an organization display name.");
      return;
    }

    setFieldError(undefined);
    setIsSaving(true);

    try {
      const updated = await updateSettings({
        displayName: displayName.trim(),
        timeZone,
        dateFormat,
      });
      setOrganizationName(updated.displayName);
      onSaved(updated);
      setBanner({
        variant: "success",
        title: "Changes saved",
        message: ORGANIZATION_MESSAGES.SETTINGS_SAVED,
      });
      showToast(ORGANIZATION_MESSAGES.SETTINGS_SAVED, "success");
    } catch (err) {
      if (
        err instanceof OrganizationWorkspaceError &&
        err.code === "VALIDATION_ERROR"
      ) {
        setFieldError(err.message);
      } else {
        setBanner({
          variant: "error",
          title: "Unable to save changes",
          message:
            err instanceof OrganizationWorkspaceError
              ? err.message
              : ORGANIZATION_MESSAGES.SAVE_ERROR,
        });
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <SettingsSection
        title="General preferences"
        description="Basic defaults used across your organization workspace."
        footer={
          canEdit ? (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
              }}
            >
              <span
                style={{
                  fontSize: "var(--text-caption-size)",
                  color: isDirty
                    ? "var(--color-accent)"
                    : "var(--color-text-muted)",
                  fontWeight: isDirty ? 600 : 400,
                }}
              >
                {isDirty
                  ? "You have unsaved changes. Save your preferences or cancel to discard edits."
                  : "All changes saved"}
              </span>
              <div style={{ display: "flex", gap: "10px" }}>
                <Button
                  type="button"
                  variant="secondary"
                  size="compact"
                  disabled={!isDirty || isSaving}
                  onClick={handleReset}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="compact"
                  loading={isSaving}
                  loadingText="Saving..."
                >
                  Save changes
                </Button>
              </div>
            </div>
          ) : undefined
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          {banner && (
            <Alert variant={banner.variant} title={banner.title}>
              {banner.message}
            </Alert>
          )}

          <FormField error={fieldError}>
            <FormLabel>Organization display name</FormLabel>
            <BoundInput
              value={displayName}
              disabled={!canEdit || isSaving}
              onChange={(e) => {
                setDisplayName(e.target.value);
                if (fieldError) setFieldError(undefined);
                if (banner) setBanner(null);
              }}
            />
            {fieldError ? (
              <FormError>{fieldError}</FormError>
            ) : (
              <FormHelperText>
                Used to identify your organization throughout the workspace.
              </FormHelperText>
            )}
          </FormField>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "16px",
            }}
          >
            <FormField>
              <FormLabel>Time zone</FormLabel>
              <Select
                size="md"
                value={timeZone}
                disabled={!canEdit || isSaving}
                options={TIME_ZONE_OPTIONS}
                onChange={(e) => {
                  setTimeZone(e.target.value);
                  if (banner) setBanner(null);
                }}
              />
            </FormField>

            <FormField>
              <FormLabel>Date format</FormLabel>
              <Select
                size="md"
                value={dateFormat}
                disabled={!canEdit || isSaving}
                options={DATE_FORMAT_OPTIONS}
                onChange={(e) => {
                  setDateFormat(e.target.value as DateFormatOption);
                  if (banner) setBanner(null);
                }}
              />
            </FormField>
          </div>

          <div
            style={{
              paddingTop: "14px",
              borderTop: "1px solid var(--color-border-subtle)",
            }}
          >
            <div
              style={{
                fontSize: "var(--text-label-size)",
                fontWeight: 700,
                color: "var(--color-text-heading)",
              }}
            >
              Organization-level configuration
            </div>
            <p
              style={{
                margin: "4px 0 0",
                fontSize: "var(--text-caption-size)",
                color: "var(--color-text-secondary)",
              }}
            >
              These preferences apply only to this organization. They do not
              change your platform account.
            </p>
          </div>
        </div>
      </SettingsSection>
    </form>
  );
}

const SERVICE_CONFIG_LINKS = [
  {
    title: "Service categories",
    description: "Manage the services your organization provides.",
    href: ORGANIZATION_ROUTES.CATEGORIES,
  },
  {
    title: "Priority settings",
    description: "Configure simple service priority levels.",
    href: ORGANIZATION_ROUTES.PRIORITIES,
  },
  {
    title: "Working schedule",
    description: "Choose working days and available hours.",
    href: ORGANIZATION_ROUTES.SCHEDULE,
  },
];

export function OrganizationSettingsView() {
  const { organizationId, permissions } = useOrganizationContext();
  const { settings, loading, error, refresh } =
    useOrganizationSettings(organizationId);

  return (
    <div>
      <PageHeader
        eyebrow="ORGANIZATION WORKSPACE"
        title="Organization Settings"
        description="Manage the basic preferences for your organization."
      />

      {loading && (
        <Card padding="lg">
          <Skeleton width="35%" height="18px" />
          <div style={{ marginTop: "16px" }}>
            <Skeleton width="100%" height="120px" />
          </div>
        </Card>
      )}

      {!loading && error && (
        <Card padding="md">
          <ErrorState
            message={error}
            action={
              <div>
                <Button variant="secondary" size="compact" onClick={refresh}>
                  Try again
                </Button>
              </div>
            }
          />
        </Card>
      )}

      {!loading && !error && settings && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <OrganizationSettingsForm
            key={`${settings.displayName}-${settings.timeZone}-${settings.dateFormat}`}
            initial={settings}
            canEdit={permissions.canManageSettings}
            onSaved={() => {
              void refresh();
            }}
          />

          <SettingsSection
            title="Service configuration"
            description="Keep the core configuration in one place."
          >
            <div>
              {SERVICE_CONFIG_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={styles.configRow}
                >
                  <div>
                    <div className={styles.configTitle}>{item.title}</div>
                    <div className={styles.configDesc}>{item.description}</div>
                  </div>
                  <span className={styles.chevron} aria-hidden="true">
                    ›
                  </span>
                </Link>
              ))}
            </div>
          </SettingsSection>
        </div>
      )}
    </div>
  );
}
