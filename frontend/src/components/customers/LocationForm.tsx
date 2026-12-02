"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AUTH_ROUTES } from "@/constants/auth";
import {
  COUNTRY_OPTIONS,
  CUSTOMER_MESSAGES,
  CUSTOMER_ROUTES,
  CUSTOMER_STATUS_OPTIONS,
  LOCATION_TYPE_OPTIONS,
} from "@/constants/customer";
import { useOrganizationContext } from "@/hooks/useOrganizationContext";
import { locationService } from "@/services/location.service";
import { OrganizationWorkspaceError } from "@/services/organization-workspace.service";
import type {
  CustomerLocation,
  CustomerLocationPayload,
  CustomerRecord,
  LocationStatus,
  LocationType,
} from "@/types/customer";
import { validateEmail } from "@/utils/validation";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { useToast } from "@/components/ui/Toast";
import { FormError } from "@/components/form/FormError";
import { FormField, useFormFieldContext } from "@/components/form/FormField";
import { FormHelperText } from "@/components/form/FormHelperText";
import { FormLabel } from "@/components/form/FormLabel";
import { PageHeader } from "@/components/platform/PageHeader";
import styles from "./CustomerLayouts.module.css";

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

export interface LocationFormProps {
  mode: "create" | "edit";
  customer: CustomerRecord;
  location?: CustomerLocation;
}

export function LocationForm({ mode, customer, location }: LocationFormProps) {
  const router = useRouter();
  const { organizationId, currentUser, permissions } = useOrganizationContext();
  const { showToast } = useToast();

  useEffect(() => {
    if (permissions.canAccessWorkspace && !permissions.canManageLocations) {
      router.replace(AUTH_ROUTES.ACCESS_DENIED);
    }
  }, [permissions.canAccessWorkspace, permissions.canManageLocations, router]);

  const isCreate = mode === "create";

  const initialValues = useMemo<CustomerLocationPayload>(
    () => ({
      name: location?.name ?? "",
      type: location?.type ?? "",
      status: location?.status ?? "ACTIVE",
      streetAddress: location?.streetAddress ?? "",
      city: location?.city ?? "",
      regionCounty: location?.regionCounty ?? "",
      postalCode: location?.postalCode ?? "",
      country: location?.country ?? "",
      contactName: location?.contactName ?? "",
      email: location?.email ?? "",
      phone: location?.phone ?? "",
      accessNotes: location?.accessNotes ?? "",
    }),
    [location]
  );

  const [values, setValues] = useState<CustomerLocationPayload>(initialValues);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [validationBanner, setValidationBanner] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [savedLocation, setSavedLocation] = useState<CustomerLocation | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);

  const isDirty = JSON.stringify(values) !== JSON.stringify(initialValues);
  const cancelTarget =
    !isCreate && location
      ? CUSTOMER_ROUTES.LOCATION_DETAILS(customer.id, location.id)
      : CUSTOMER_ROUTES.LOCATIONS(customer.id);

  const updateField = <K extends keyof CustomerLocationPayload>(
    key: K,
    val: CustomerLocationPayload[K]
  ) => {
    setValues((prev) => ({ ...prev, [key]: val }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (validationBanner) setValidationBanner(null);
    if (requestError) setRequestError(null);
  };

  const performSubmit = async () => {
    setValidationBanner(null);
    setRequestError(null);

    const nextErrors: Record<string, string> = {};
    if (!values.name.trim()) {
      nextErrors.name = CUSTOMER_MESSAGES.LOCATION_NAME_REQUIRED;
    }
    if (!values.type) {
      nextErrors.type = CUSTOMER_MESSAGES.LOCATION_TYPE_REQUIRED;
    }
    if (!values.streetAddress.trim()) {
      nextErrors.streetAddress = CUSTOMER_MESSAGES.STREET_REQUIRED;
    }
    if (!values.city.trim()) {
      nextErrors.city = CUSTOMER_MESSAGES.CITY_REQUIRED;
    }
    if (!values.country.trim()) {
      nextErrors.country = CUSTOMER_MESSAGES.COUNTRY_REQUIRED;
    }
    if (values.email.trim()) {
      const emailErr = validateEmail(values.email);
      if (emailErr) nextErrors.email = emailErr;
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setValidationBanner(
        "The record has not been saved. Complete all required fields below."
      );
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const actorName = currentUser?.fullName ?? "Alex Morgan";
      if (isCreate) {
        const created = await locationService.createLocation(
          organizationId,
          customer.id,
          values,
          actorName
        );
        setSavedLocation(created);
        showToast(CUSTOMER_MESSAGES.LOCATION_CREATED, "success");
      } else if (location) {
        const updated = await locationService.updateLocation(
          organizationId,
          customer.id,
          location.id,
          values,
          actorName
        );
        setSavedLocation(updated);
        showToast(CUSTOMER_MESSAGES.LOCATION_UPDATED, "success");
      }
    } catch (err) {
      if (err instanceof OrganizationWorkspaceError) {
        if (err.code === "VALIDATION_ERROR") {
          if (err.fieldErrors) setFieldErrors(err.fieldErrors);
          setValidationBanner(err.message);
        } else {
          setRequestError(err.message);
        }
      } else {
        setRequestError(CUSTOMER_MESSAGES.CUSTOMER_SAVE_ERROR);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performSubmit();
  };

  const handleCancelClick = () => {
    if (isDirty && !savedLocation) {
      setLeaveModalOpen(true);
      return;
    }
    router.push(cancelTarget);
  };

  return (
    <div>
      <nav className={styles.breadcrumbLine} aria-label="Breadcrumb">
        <Link href={CUSTOMER_ROUTES.LIST}>Customers</Link>
        <span aria-hidden="true">/</span>
        <Link href={CUSTOMER_ROUTES.DETAILS(customer.id)}>{customer.name}</Link>
        <span aria-hidden="true">/</span>
        <Link href={CUSTOMER_ROUTES.LOCATIONS(customer.id)}>Locations</Link>
        {!isCreate && location && (
          <>
            <span aria-hidden="true">/</span>
            <Link
              href={CUSTOMER_ROUTES.LOCATION_DETAILS(customer.id, location.id)}
            >
              {location.name}
            </Link>
          </>
        )}
        <span aria-hidden="true">/</span>
        <span>{isCreate ? "Create" : "Edit"}</span>
      </nav>

      <PageHeader
        eyebrow=""
        title={isCreate ? "Create Location" : "Edit Location"}
        description={
          isCreate
            ? `Add a service location for ${customer.name}.`
            : `Update this service location for ${customer.name}.`
        }
      />

      <div style={{ marginBottom: "18px" }}>
        <Alert variant="info" title={`Customer · ${customer.name}`}>
          {isCreate
            ? `${customer.code} · This location will belong to this customer.`
            : `${customer.code} · ${location?.name ?? ""} · ${
                location?.code ?? ""
              }`}
        </Alert>
      </div>

      {savedLocation ? (
        <Card padding="lg">
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <Alert
              variant="success"
              title={isCreate ? "Location created" : "Location updated"}
            >
              {savedLocation.name} · {savedLocation.code} · {customer.name}. The
              latest location details are available.
            </Alert>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              <Button
                type="button"
                variant="primary"
                size="compact"
                onClick={() =>
                  router.push(
                    CUSTOMER_ROUTES.LOCATION_DETAILS(
                      customer.id,
                      savedLocation.id
                    )
                  )
                }
              >
                View Location Details
              </Button>
              <Link
                href={CUSTOMER_ROUTES.LOCATIONS(customer.id)}
                style={{ textDecoration: "none" }}
              >
                <Button type="button" variant="secondary" size="compact">
                  Back to Locations
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      ) : (
        <div className={styles.formLayoutGrid}>
          <form
            onSubmit={handleSubmit}
            noValidate
            className={styles.formCardsColumn}
          >
            {validationBanner && (
              <Alert variant="error" title="Check the highlighted fields">
                {validationBanner}
              </Alert>
            )}

            {isSubmitting && (
              <Alert
                variant="info"
                title={isCreate ? "Creating location..." : "Saving changes..."}
              >
                Do not close this page. Your information is being saved.
              </Alert>
            )}

            {requestError && (
              <Alert
                variant="error"
                title={isCreate ? "Location not created" : "Changes not saved"}
              >
                <div>{requestError}</div>
                <div style={{ marginTop: "10px" }}>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={performSubmit}
                  >
                    Try again
                  </Button>
                </div>
              </Alert>
            )}

            {/* Section 1: Location Information */}
            <Card padding="md">
              <div style={{ marginBottom: "16px" }}>
                <h2
                  style={{
                    margin: 0,
                    fontSize: "15px",
                    fontWeight: 700,
                    color: "var(--color-text-heading)",
                  }}
                >
                  Location information
                </h2>
                <p
                  style={{
                    margin: "4px 0 0",
                    fontSize: "var(--text-caption-size)",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  A recognizable name helps your team identify the right site.
                </p>
              </div>

              <div className={styles.twoColFields}>
                <FormField error={fieldErrors.name}>
                  <FormLabel required>Location name</FormLabel>
                  <BoundInput
                    placeholder="e.g. Nairobi HQ"
                    value={values.name}
                    disabled={isSubmitting}
                    onChange={(e) => updateField("name", e.target.value)}
                  />
                  {fieldErrors.name ? (
                    <FormError>{fieldErrors.name}</FormError>
                  ) : (
                    <FormHelperText>
                      Use a name your team will recognize.
                    </FormHelperText>
                  )}
                </FormField>

                <FormField error={fieldErrors.type}>
                  <FormLabel required>Location type</FormLabel>
                  <Select
                    size="md"
                    value={values.type}
                    disabled={isSubmitting}
                    hasError={Boolean(fieldErrors.type)}
                    options={LOCATION_TYPE_OPTIONS}
                    onChange={(e) =>
                      updateField("type", e.target.value as LocationType | "")
                    }
                  />
                  {fieldErrors.type ? (
                    <FormError>{fieldErrors.type}</FormError>
                  ) : (
                    <FormHelperText>Identify how this site is used.</FormHelperText>
                  )}
                </FormField>
              </div>

              {!isCreate && (
                <div style={{ marginTop: "16px", maxWidth: "260px" }}>
                  <FormField>
                    <FormLabel>Status</FormLabel>
                    <Select
                      size="md"
                      value={values.status}
                      disabled={isSubmitting}
                      options={CUSTOMER_STATUS_OPTIONS}
                      onChange={(e) =>
                        updateField("status", e.target.value as LocationStatus)
                      }
                    />
                  </FormField>
                </div>
              )}
            </Card>

            {/* Section 2: Service Address */}
            <Card padding="md">
              <div style={{ marginBottom: "16px" }}>
                <h2
                  style={{
                    margin: 0,
                    fontSize: "15px",
                    fontWeight: 700,
                    color: "var(--color-text-heading)",
                  }}
                >
                  Service address
                </h2>
                <p
                  style={{
                    margin: "4px 0 0",
                    fontSize: "var(--text-caption-size)",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  The physical address where technical services are provided.
                </p>
              </div>

              <div className={styles.twoColFields}>
                <FormField error={fieldErrors.streetAddress}>
                  <FormLabel required>Street address</FormLabel>
                  <BoundInput
                    placeholder="Street, building and floor"
                    value={values.streetAddress}
                    disabled={isSubmitting}
                    onChange={(e) =>
                      updateField("streetAddress", e.target.value)
                    }
                  />
                  {fieldErrors.streetAddress ? (
                    <FormError>{fieldErrors.streetAddress}</FormError>
                  ) : (
                    <FormHelperText>
                      Include building details where relevant.
                    </FormHelperText>
                  )}
                </FormField>

                <FormField error={fieldErrors.city}>
                  <FormLabel required>City</FormLabel>
                  <BoundInput
                    placeholder="e.g. Nairobi"
                    value={values.city}
                    disabled={isSubmitting}
                    onChange={(e) => updateField("city", e.target.value)}
                  />
                  {fieldErrors.city ? (
                    <FormError>{fieldErrors.city}</FormError>
                  ) : (
                    <FormHelperText>
                      City or town of the service location.
                    </FormHelperText>
                  )}
                </FormField>

                <FormField>
                  <FormLabel>Region / county</FormLabel>
                  <BoundInput
                    placeholder="e.g. Nairobi County"
                    value={values.regionCounty}
                    disabled={isSubmitting}
                    onChange={(e) =>
                      updateField("regionCounty", e.target.value)
                    }
                  />
                  <FormHelperText>Optional region or county.</FormHelperText>
                </FormField>

                <FormField>
                  <FormLabel>Postal code</FormLabel>
                  <BoundInput
                    placeholder="e.g. 00100"
                    value={values.postalCode}
                    disabled={isSubmitting}
                    onChange={(e) => updateField("postalCode", e.target.value)}
                  />
                  <FormHelperText>Optional postal or ZIP code.</FormHelperText>
                </FormField>
              </div>

              <div style={{ marginTop: "16px" }}>
                <FormField error={fieldErrors.country}>
                  <FormLabel required>Country</FormLabel>
                  <Select
                    size="md"
                    value={values.country}
                    disabled={isSubmitting}
                    hasError={Boolean(fieldErrors.country)}
                    options={COUNTRY_OPTIONS}
                    onChange={(e) => updateField("country", e.target.value)}
                  />
                  {fieldErrors.country ? (
                    <FormError>{fieldErrors.country}</FormError>
                  ) : (
                    <FormHelperText>
                      Country of this service location.
                    </FormHelperText>
                  )}
                </FormField>
              </div>
            </Card>

            {/* Section 3: On-site Contact & Access */}
            <Card padding="md">
              <div style={{ marginBottom: "16px" }}>
                <h2
                  style={{
                    margin: 0,
                    fontSize: "15px",
                    fontWeight: 700,
                    color: "var(--color-text-heading)",
                  }}
                >
                  On-site contact & access
                </h2>
                <p
                  style={{
                    margin: "4px 0 0",
                    fontSize: "var(--text-caption-size)",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  Optional details to help your team reach the right person.
                </p>
              </div>

              <div className={styles.twoColFields}>
                <FormField>
                  <FormLabel>Contact name</FormLabel>
                  <BoundInput
                    placeholder="e.g. Brian Mutua"
                    value={values.contactName}
                    disabled={isSubmitting}
                    onChange={(e) => updateField("contactName", e.target.value)}
                  />
                  <FormHelperText>
                    Contact based at this location.
                  </FormHelperText>
                </FormField>

                <FormField error={fieldErrors.email}>
                  <FormLabel>Email address</FormLabel>
                  <BoundInput
                    type="email"
                    placeholder="name@company.com"
                    value={values.email}
                    disabled={isSubmitting}
                    onChange={(e) => updateField("email", e.target.value)}
                  />
                  {fieldErrors.email ? (
                    <FormError>{fieldErrors.email}</FormError>
                  ) : (
                    <FormHelperText>
                      Optional on-site contact email.
                    </FormHelperText>
                  )}
                </FormField>

                <FormField error={fieldErrors.phone}>
                  <FormLabel>Phone number</FormLabel>
                  <BoundInput
                    type="tel"
                    placeholder="e.g. +254 722 610 840"
                    value={values.phone}
                    disabled={isSubmitting}
                    onChange={(e) => updateField("phone", e.target.value)}
                  />
                  {fieldErrors.phone ? (
                    <FormError>{fieldErrors.phone}</FormError>
                  ) : (
                    <FormHelperText>Include the country code.</FormHelperText>
                  )}
                </FormField>

                <FormField>
                  <FormLabel>Access notes</FormLabel>
                  <BoundInput
                    placeholder="Reception, floor or arrival instructions"
                    value={values.accessNotes}
                    disabled={isSubmitting}
                    onChange={(e) => updateField("accessNotes", e.target.value)}
                  />
                  <FormHelperText>
                    Practical arrival information only.
                  </FormHelperText>
                </FormField>
              </div>
            </Card>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
                paddingTop: "4px",
              }}
            >
              <span
                style={{
                  fontSize: "var(--text-caption-size)",
                  color: "var(--color-text-muted)",
                }}
              >
                {isCreate
                  ? "* Required fields"
                  : "Changes are only applied when you save."}
              </span>

              <div style={{ display: "flex", gap: "10px" }}>
                <Button
                  type="button"
                  variant="secondary"
                  size="compact"
                  disabled={isSubmitting}
                  onClick={handleCancelClick}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="compact"
                  loading={isSubmitting}
                  loadingText={isCreate ? "Creating..." : "Saving..."}
                >
                  {isCreate ? "Create Location" : "Save Changes"}
                </Button>
              </div>
            </div>
          </form>

          <Card padding="md">
            <h3
              style={{
                margin: 0,
                fontSize: "15px",
                fontWeight: 700,
                color: "var(--color-text-heading)",
              }}
            >
              {isCreate ? "A clear service record" : "Keep records current"}
            </h3>
            <p
              style={{
                margin: "8px 0 0",
                fontSize: "var(--text-label-size)",
                color: "var(--color-text-secondary)",
                lineHeight: 1.55,
              }}
            >
              Each location belongs to one customer. Use the service address and
              on-site contact to help your team find the right place.
            </p>
            <p
              style={{
                margin: "12px 0 0",
                fontSize: "var(--text-caption-size)",
                color: "var(--color-text-muted)",
                lineHeight: 1.5,
              }}
            >
              {isCreate
                ? "After creation, you'll return to the location details."
                : "Your changes stay on this page until you select Save Changes."}
            </p>
          </Card>
        </div>
      )}

      <Modal
        open={leaveModalOpen}
        onClose={() => setLeaveModalOpen(false)}
        title="Leave without saving?"
        description="Your changes will be lost if you leave now. Keep editing to finish this record."
      >
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
          <Button
            type="button"
            variant="danger"
            size="compact"
            onClick={() => {
              setLeaveModalOpen(false);
              router.push(cancelTarget);
            }}
          >
            Discard changes
          </Button>
          <Button
            type="button"
            variant="primary"
            size="compact"
            onClick={() => setLeaveModalOpen(false)}
          >
            Keep editing
          </Button>
        </div>
      </Modal>
    </div>
  );
}
