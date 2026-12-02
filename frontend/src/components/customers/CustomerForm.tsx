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
} from "@/constants/customer";
import { useOrganizationContext } from "@/hooks/useOrganizationContext";
import { customerService } from "@/services/customer.service";
import { OrganizationWorkspaceError } from "@/services/organization-workspace.service";
import type {
  CustomerPayload,
  CustomerRecord,
  CustomerStatus,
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

export interface CustomerFormProps {
  mode: "create" | "edit";
  customer?: CustomerRecord;
}

export function CustomerForm({ mode, customer }: CustomerFormProps) {
  const router = useRouter();
  const { organizationId, currentUser, permissions } = useOrganizationContext();
  const { showToast } = useToast();

  const isCreate = mode === "create";
  const hasWritePermission = isCreate
    ? permissions.canCreateCustomers
    : permissions.canEditCustomers;

  useEffect(() => {
    if (permissions.canAccessWorkspace && !hasWritePermission) {
      router.replace(AUTH_ROUTES.ACCESS_DENIED);
    }
  }, [permissions.canAccessWorkspace, hasWritePermission, router]);

  const initialValues = useMemo<CustomerPayload>(
    () => ({
      name: customer?.name ?? "",
      status: customer?.status ?? "ACTIVE",
      contactName: customer?.contactName ?? "",
      contactRole: customer?.contactRole ?? "",
      email: customer?.email ?? "",
      phone: customer?.phone ?? "",
      streetAddress: customer?.streetAddress ?? "",
      cityPostal: customer?.cityPostal ?? "",
      country: customer?.country ?? "",
    }),
    [customer]
  );

  const [values, setValues] = useState<CustomerPayload>(initialValues);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [validationBanner, setValidationBanner] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [savedCustomer, setSavedCustomer] = useState<CustomerRecord | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);

  const isDirty = JSON.stringify(values) !== JSON.stringify(initialValues);

  const cancelTarget =
    !isCreate && customer
      ? CUSTOMER_ROUTES.DETAILS(customer.id)
      : CUSTOMER_ROUTES.LIST;

  const updateField = <K extends keyof CustomerPayload>(
    key: K,
    val: CustomerPayload[K]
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
      nextErrors.name = CUSTOMER_MESSAGES.CUSTOMER_NAME_REQUIRED;
    }
    if (!values.contactName.trim()) {
      nextErrors.contactName = CUSTOMER_MESSAGES.CONTACT_NAME_REQUIRED;
    }
    const emailErr = validateEmail(values.email);
    if (emailErr) {
      nextErrors.email = emailErr;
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
        const created = await customerService.createCustomer(
          organizationId,
          values,
          actorName
        );
        setSavedCustomer(created);
        showToast(CUSTOMER_MESSAGES.CUSTOMER_CREATED, "success");
      } else if (customer) {
        const updated = await customerService.updateCustomer(
          organizationId,
          customer.id,
          values,
          actorName
        );
        setSavedCustomer(updated);
        showToast(CUSTOMER_MESSAGES.CUSTOMER_UPDATED, "success");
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
    if (isDirty && !savedCustomer) {
      setLeaveModalOpen(true);
      return;
    }
    router.push(cancelTarget);
  };

  return (
    <div>
      <nav className={styles.breadcrumbLine} aria-label="Breadcrumb">
        <Link href={CUSTOMER_ROUTES.LIST}>Customers</Link>
        {!isCreate && customer && (
          <>
            <span aria-hidden="true">/</span>
            <Link href={CUSTOMER_ROUTES.DETAILS(customer.id)}>
              {customer.name}
            </Link>
          </>
        )}
        <span aria-hidden="true">/</span>
        <span>{isCreate ? "Create Customer" : "Edit"}</span>
      </nav>

      <PageHeader
        eyebrow=""
        title={isCreate ? "Create Customer" : "Edit Customer"}
        description={
          isCreate
            ? "Register a customer and their primary contact information."
            : "Update the information your team uses to serve this customer."
        }
      />

      <div style={{ marginBottom: "18px" }}>
        <Alert
          variant="info"
          title={
            isCreate
              ? "New customer record"
              : `Editing · ${customer?.code ?? ""}`
          }
        >
          {isCreate
            ? "Customer references are generated when you create a record."
            : `${customer?.name ?? ""} · Changes update the existing record.`}
        </Alert>
      </div>

      {savedCustomer ? (
        <Card padding="lg">
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <Alert
              variant="success"
              title={isCreate ? "Customer created" : "Customer updated"}
            >
              {savedCustomer.name} · {savedCustomer.code}. Your team can use the
              latest customer information.
            </Alert>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              <Button
                type="button"
                variant="primary"
                size="compact"
                onClick={() =>
                  router.push(CUSTOMER_ROUTES.DETAILS(savedCustomer.id))
                }
              >
                View Customer Details
              </Button>
              <Link href={CUSTOMER_ROUTES.LIST} style={{ textDecoration: "none" }}>
                <Button type="button" variant="secondary" size="compact">
                  Back to Customers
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
                title={isCreate ? "Creating customer..." : "Saving changes..."}
              >
                Do not close this page. Your information is being saved.
              </Alert>
            )}

            {requestError && (
              <Alert
                variant="error"
                title={isCreate ? "Customer not created" : "Changes not saved"}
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

            {/* Section 1: Customer Information */}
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
                  Customer information
                </h2>
                <p
                  style={{
                    margin: "4px 0 0",
                    fontSize: "var(--text-caption-size)",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  The core identity used across your service workspace.
                </p>
              </div>

              <div className={styles.twoColFields}>
                <FormField error={fieldErrors.name}>
                  <FormLabel required>Customer name</FormLabel>
                  <BoundInput
                    placeholder="e.g. Atlas Facilities Group"
                    value={values.name}
                    disabled={isSubmitting}
                    onChange={(e) => updateField("name", e.target.value)}
                  />
                  {fieldErrors.name ? (
                    <FormError>{fieldErrors.name}</FormError>
                  ) : (
                    <FormHelperText>
                      Use the name your team recognizes.
                    </FormHelperText>
                  )}
                </FormField>

                <FormField>
                  <FormLabel>Status</FormLabel>
                  <Select
                    size="md"
                    value={values.status}
                    disabled={isSubmitting}
                    options={CUSTOMER_STATUS_OPTIONS}
                    onChange={(e) =>
                      updateField("status", e.target.value as CustomerStatus)
                    }
                  />
                  <FormHelperText>
                    Active customers are available to your team.
                  </FormHelperText>
                </FormField>
              </div>
            </Card>

            {/* Section 2: Primary Contact */}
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
                  Primary contact
                </h2>
                <p
                  style={{
                    margin: "4px 0 0",
                    fontSize: "var(--text-caption-size)",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  Who should your team contact about this customer?
                </p>
              </div>

              <div className={styles.twoColFields}>
                <FormField error={fieldErrors.contactName}>
                  <FormLabel required>Contact name</FormLabel>
                  <BoundInput
                    placeholder="e.g. Naomi Kamau"
                    value={values.contactName}
                    disabled={isSubmitting}
                    onChange={(e) => updateField("contactName", e.target.value)}
                  />
                  {fieldErrors.contactName ? (
                    <FormError>{fieldErrors.contactName}</FormError>
                  ) : (
                    <FormHelperText>Main point of contact.</FormHelperText>
                  )}
                </FormField>

                <FormField>
                  <FormLabel>Contact role</FormLabel>
                  <BoundInput
                    placeholder="e.g. Facilities Manager"
                    value={values.contactRole}
                    disabled={isSubmitting}
                    onChange={(e) => updateField("contactRole", e.target.value)}
                  />
                  <FormHelperText>
                    Optional job title or responsibility.
                  </FormHelperText>
                </FormField>

                <FormField error={fieldErrors.email}>
                  <FormLabel required>Email address</FormLabel>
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
                      Use a valid work email address.
                    </FormHelperText>
                  )}
                </FormField>

                <FormField error={fieldErrors.phone}>
                  <FormLabel>Phone number</FormLabel>
                  <BoundInput
                    type="tel"
                    placeholder="e.g. +254 712 480 620"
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
              </div>
            </Card>

            {/* Section 3: Registered Address */}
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
                  Registered address
                </h2>
                <p
                  style={{
                    margin: "4px 0 0",
                    fontSize: "var(--text-caption-size)",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  Optional customer address. Service sites are added as
                  locations.
                </p>
              </div>

              <div className={styles.twoColFields}>
                <FormField>
                  <FormLabel>Street address</FormLabel>
                  <BoundInput
                    placeholder="Street and building"
                    value={values.streetAddress}
                    disabled={isSubmitting}
                    onChange={(e) =>
                      updateField("streetAddress", e.target.value)
                    }
                  />
                  <FormHelperText>
                    Optional. Add a service location separately.
                  </FormHelperText>
                </FormField>

                <FormField>
                  <FormLabel>City and postal code</FormLabel>
                  <BoundInput
                    placeholder="City, postal code"
                    value={values.cityPostal}
                    disabled={isSubmitting}
                    onChange={(e) => updateField("cityPostal", e.target.value)}
                  />
                  <FormHelperText>Optional registered address.</FormHelperText>
                </FormField>
              </div>

              <div style={{ marginTop: "16px" }}>
                <FormField>
                  <FormLabel>Country</FormLabel>
                  <Select
                    size="md"
                    value={values.country}
                    disabled={isSubmitting}
                    options={COUNTRY_OPTIONS}
                    onChange={(e) => updateField("country", e.target.value)}
                  />
                  <FormHelperText>
                    Where the customer is registered.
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
                  {isCreate ? "Create Customer" : "Save Changes"}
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
              Customer records keep identity and contact details together. Add
              the customer&apos;s service sites as locations after creation.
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
                ? "After creation, you'll return to the customer details."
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
