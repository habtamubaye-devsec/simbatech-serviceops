"use client";

import React, { useState } from "react";
import { ORGANIZATION_MESSAGES } from "@/constants/organization";
import { useOrganizationContext } from "@/hooks/useOrganizationContext";
import { useOrganizationProfile } from "@/hooks/useOrganizationProfile";
import { OrganizationWorkspaceError } from "@/services/organization-workspace.service";
import type { OrganizationProfileData } from "@/types/organization";
import { validateEmail } from "@/utils/validation";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/common/Skeleton";
import { FormError } from "@/components/form/FormError";
import { FormField, useFormFieldContext } from "@/components/form/FormField";
import { FormLabel } from "@/components/form/FormLabel";
import { DetailRow } from "@/components/platform/DetailRow";
import { PageHeader } from "@/components/platform/PageHeader";
import styles from "./OrganizationProfileView.module.css";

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

function OrganizationProfileEditor({
  profile,
  onCancel,
  onSave,
}: {
  profile: OrganizationProfileData;
  onCancel: () => void;
  onSave: (updated: OrganizationProfileData) => void;
}) {
  const { updateProfile } = useOrganizationProfile(profile.id);
  const { setOrganizationName } = useOrganizationContext();
  const { showToast } = useToast();

  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [website, setWebsite] = useState(profile.website);
  const [address, setAddress] = useState(profile.address);
  const [cityCountry, setCityCountry] = useState(profile.cityCountry);
  const [about, setAbout] = useState(profile.about);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = "Enter an organization name.";
    const emailErr = validateEmail(email);
    if (emailErr) nextErrors.email = emailErr;

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setIsSaving(true);

    try {
      const updated = await updateProfile({
        name,
        email,
        phone,
        website,
        address,
        cityCountry,
        about,
      });
      setOrganizationName(updated.name);
      showToast(ORGANIZATION_MESSAGES.PROFILE_SAVED, "success");
      onSave(updated);
    } catch (err) {
      if (err instanceof OrganizationWorkspaceError) {
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
        setSubmitError(err.message);
      } else {
        setSubmitError(ORGANIZATION_MESSAGES.SAVE_ERROR);
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card padding="lg">
      <div
        style={{
          paddingBottom: "16px",
          marginBottom: "20px",
          borderBottom: "1px solid var(--color-border-subtle)",
        }}
      >
        <div
          style={{
            fontSize: "11px",
            fontWeight: 600,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "var(--color-accent)",
            marginBottom: "4px",
          }}
        >
          ORG-02 · EDIT PROFILE
        </div>
        <h2
          style={{
            margin: 0,
            fontSize: "17px",
            fontWeight: 700,
            color: "var(--color-text-heading)",
          }}
        >
          Edit organization profile
        </h2>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        style={{ display: "flex", flexDirection: "column", gap: "18px" }}
      >
        {submitError && (
          <Alert variant="error" title="Unable to save changes">
            {submitError}
          </Alert>
        )}

        <div className={styles.formGrid}>
          <FormField error={fieldErrors.name}>
            <FormLabel required>Organization name</FormLabel>
            <BoundInput
              value={name}
              disabled={isSaving}
              onChange={(e) => {
                setName(e.target.value);
                if (fieldErrors.name) {
                  setFieldErrors((p) => ({ ...p, name: "" }));
                }
              }}
            />
            <FormError>{fieldErrors.name}</FormError>
          </FormField>

          <FormField error={fieldErrors.email}>
            <FormLabel required>Contact email</FormLabel>
            <BoundInput
              type="email"
              value={email}
              disabled={isSaving}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) {
                  setFieldErrors((p) => ({ ...p, email: "" }));
                }
              }}
            />
            <FormError>{fieldErrors.email}</FormError>
          </FormField>

          <FormField>
            <FormLabel>Phone number</FormLabel>
            <BoundInput
              type="tel"
              value={phone}
              disabled={isSaving}
              onChange={(e) => setPhone(e.target.value)}
            />
          </FormField>

          <FormField>
            <FormLabel>Website</FormLabel>
            <BoundInput
              value={website}
              disabled={isSaving}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </FormField>

          <FormField>
            <FormLabel>Address</FormLabel>
            <BoundInput
              value={address}
              disabled={isSaving}
              onChange={(e) => setAddress(e.target.value)}
            />
          </FormField>

          <FormField>
            <FormLabel>City / Country</FormLabel>
            <BoundInput
              value={cityCountry}
              disabled={isSaving}
              onChange={(e) => setCityCountry(e.target.value)}
            />
          </FormField>
        </div>

        <FormField>
          <FormLabel>About</FormLabel>
          <BoundInput
            value={about}
            disabled={isSaving}
            onChange={(e) => setAbout(e.target.value)}
          />
        </FormField>

        <div
          style={{
            paddingTop: "16px",
            borderTop: "1px solid var(--color-border-subtle)",
            display: "flex",
            justifyContent: "flex-end",
            gap: "10px",
            flexWrap: "wrap",
          }}
        >
          <Button
            type="button"
            variant="secondary"
            size="compact"
            disabled={isSaving}
            onClick={onCancel}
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
      </form>
    </Card>
  );
}

export function OrganizationProfileView() {
  const { organizationId, permissions } = useOrganizationContext();
  const { profile, loading, error, refresh } =
    useOrganizationProfile(organizationId);

  const [isEditing, setIsEditing] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  return (
    <div>
      <PageHeader
        eyebrow="ORGANIZATION WORKSPACE"
        title="Organization Profile"
        description="The company details that identify your organization."
      />

      {loading && (
        <Card padding="lg">
          <Skeleton width="35%" height="20px" />
          <div style={{ marginTop: "18px" }}>
            <Skeleton width="100%" height="140px" />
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

      {!loading && !error && profile && isEditing && (
        <OrganizationProfileEditor
          profile={profile}
          onCancel={() => setIsEditing(false)}
          onSave={async () => {
            await refresh();
            setIsEditing(false);
            setSavedBanner(true);
          }}
        />
      )}

      {!loading && !error && profile && !isEditing && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {savedBanner && (
            <Alert variant="success" title="Changes saved">
              {ORGANIZATION_MESSAGES.PROFILE_SAVED}
            </Alert>
          )}

          {!permissions.canEditProfile && (
            <Alert variant="info">
              You have view-only access to the organization profile. Contact an
              Organization Owner or Operations Manager to make changes.
            </Alert>
          )}

          <Card padding="lg">
            <div
              style={{
                paddingBottom: "18px",
                borderBottom: "1px solid var(--color-border-subtle)",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: "12px",
              }}
            >
              <div>
                <h2
                  style={{
                    margin: 0,
                    fontSize: "16px",
                    fontWeight: 700,
                    color: "var(--color-text-heading)",
                  }}
                >
                  Company information
                </h2>
                <p
                  style={{
                    margin: "4px 0 0",
                    fontSize: "var(--text-label-size)",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  Organization details visible within this workspace.
                </p>
                <div style={{ marginTop: "18px" }}>
                  <div
                    style={{
                      fontSize: "20px",
                      fontWeight: 700,
                      color: "var(--color-text-heading)",
                    }}
                  >
                    {profile.name}
                  </div>
                  <div
                    style={{
                      marginTop: "2px",
                      fontSize: "var(--text-label-size)",
                      color: "var(--color-text-secondary)",
                    }}
                  >
                    {profile.companyType}
                  </div>
                </div>
              </div>

              {permissions.canEditProfile && (
                <Button
                  type="button"
                  variant="secondary"
                  size="compact"
                  onClick={() => {
                    setSavedBanner(false);
                    setIsEditing(true);
                  }}
                >
                  Edit profile
                </Button>
              )}
            </div>

            <dl className={styles.detailGrid}>
              <DetailRow label="Organization name" value={profile.name} />
              <DetailRow label="Contact email" value={profile.email} />
              <DetailRow label="Phone number" value={profile.phone || "—"} />
              <DetailRow label="Website" value={profile.website || "—"} />
              <DetailRow label="Address" value={profile.address || "—"} />
              <DetailRow
                label="City / Country"
                value={profile.cityCountry || "—"}
              />
            </dl>
          </Card>

          <Card padding="lg">
            <h2
              style={{
                margin: "0 0 10px",
                fontSize: "16px",
                fontWeight: 700,
                color: "var(--color-text-heading)",
              }}
            >
              About the organization
            </h2>
            <p
              style={{
                margin: 0,
                fontSize: "var(--text-body-size)",
                color: "var(--color-text-secondary)",
                lineHeight: 1.55,
              }}
            >
              {profile.about || "No organization description provided."}
            </p>
          </Card>

          <div
            style={{
              padding: "14px 16px",
              borderRadius: "var(--radius-control)",
              border: "1px solid var(--color-border-subtle)",
              backgroundColor: "var(--color-surface-muted)",
              fontSize: "var(--text-label-size)",
              color: "var(--color-text-secondary)",
            }}
          >
            Organization profile is separate from platform administration.
            Changes apply to this organization only.
          </div>
        </div>
      )}
    </div>
  );
}
