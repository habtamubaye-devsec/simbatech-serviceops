"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CUSTOMER_MESSAGES, CUSTOMER_ROUTES } from "@/constants/customer";
import { useCustomer } from "@/hooks/useCustomer";
import { useCustomerLocations } from "@/hooks/useCustomerLocations";
import { useOrganizationContext } from "@/hooks/useOrganizationContext";
import { formatUtcDate } from "@/utils/date";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/Toast";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { DetailRow } from "@/components/platform/DetailRow";
import { PageHeader } from "@/components/platform/PageHeader";
import { StatusConfirmationModal } from "@/components/platform/StatusConfirmationModal";
import { RelatedRecordsSection } from "./RelatedRecordsSection";
import styles from "./CustomerLayouts.module.css";

export function CustomerDetailsView({ customerId }: { customerId: string }) {
  const { organizationId, currentUser, permissions } = useOrganizationContext();
  const { customer, loading, error, notFound, refresh, updateStatus } =
    useCustomer(organizationId, customerId);
  const { locations } = useCustomerLocations(organizationId, customerId);
  const { showToast } = useToast();

  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const handleToggleStatus = async () => {
    if (!customer) return;
    setIsUpdatingStatus(true);
    try {
      const nextStatus = customer.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
      await updateStatus(nextStatus, currentUser?.fullName ?? "Alex Morgan");
      setStatusModalOpen(false);
      showToast(CUSTOMER_MESSAGES.CUSTOMER_STATUS_UPDATED, "success");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  if (loading) {
    return (
      <Card padding="lg">
        <LoadingState message="Loading customer details..." />
      </Card>
    );
  }

  if (notFound || error || !customer) {
    return (
      <div>
        <nav className={styles.breadcrumbLine} aria-label="Breadcrumb">
          <Link href={CUSTOMER_ROUTES.LIST}>Customers</Link>
          <span aria-hidden="true">/</span>
          <span>Customer Details</span>
        </nav>
        <Card padding="md">
          <ErrorState
            message={error ?? CUSTOMER_MESSAGES.CUSTOMER_NOT_FOUND}
            action={
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                {!notFound && (
                  <Button variant="secondary" size="compact" onClick={refresh}>
                    Try again
                  </Button>
                )}
                <Link
                  href={CUSTOMER_ROUTES.LIST}
                  style={{ textDecoration: "none" }}
                >
                  <Button variant="primary" size="compact">
                    Return to Customers
                  </Button>
                </Link>
              </div>
            }
          />
        </Card>
      </div>
    );
  }

  const registeredAddress = [
    customer.streetAddress,
    [customer.cityPostal, customer.country].filter(Boolean).join(", "),
  ]
    .filter(Boolean)
    .join("\n");

  const uniqueCities = Array.from(
    new Set(locations.map((l) => l.city).filter(Boolean))
  );

  const locationSummary =
    locations.length === 0
      ? undefined
      : `${locations.length} ${
          locations.length === 1 ? "location" : "locations"
        }${uniqueCities.length > 0 ? ` · ${uniqueCities.join(" and ")}` : ""}`;

  return (
    <div>
      <nav className={styles.breadcrumbLine} aria-label="Breadcrumb">
        <Link href={CUSTOMER_ROUTES.LIST}>Customers</Link>
        <span aria-hidden="true">/</span>
        <span>{customer.name}</span>
      </nav>

      <PageHeader
        eyebrow=""
        title={customer.name}
        description="Customer information and service location overview."
        action={
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {permissions.canManageCustomerStatus && (
              <Button
                type="button"
                variant="secondary"
                size="compact"
                onClick={() => setStatusModalOpen(true)}
              >
                {customer.status === "ACTIVE"
                  ? "Deactivate"
                  : "Activate"}
              </Button>
            )}
            {permissions.canEditCustomers && (
              <Link
                href={CUSTOMER_ROUTES.EDIT(customer.id)}
                style={{ textDecoration: "none" }}
              >
                <Button variant="secondary" size="compact">
                  Edit Customer
                </Button>
              </Link>
            )}
          </div>
        }
      />

      <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
        {/* Identity & Sub-navigation Tabs */}
        <Card padding="md">
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: "12px",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: "11px",
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "var(--color-text-muted)",
                }}
              >
                CUSTOMER · {customer.code}
              </div>
              <h2
                style={{
                  margin: "4px 0 0",
                  fontSize: "20px",
                  fontWeight: 700,
                  color: "var(--color-text-heading)",
                }}
              >
                {customer.name}
              </h2>
            </div>

            <StatusBadge status={customer.status} />
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "8px",
              marginTop: "16px",
            }}
            role="tablist"
            aria-label="Customer workspace sections"
          >
            <Link
              href={CUSTOMER_ROUTES.DETAILS(customer.id)}
              role="tab"
              aria-selected={true}
              style={{ textDecoration: "none" }}
            >
              <Button variant="primary" size="sm">
                Overview
              </Button>
            </Link>
            <Link
              href={CUSTOMER_ROUTES.LOCATIONS(customer.id)}
              role="tab"
              aria-selected={false}
              style={{ textDecoration: "none" }}
            >
              <Button variant="secondary" size="sm">
                Locations ({customer.locationsCount})
              </Button>
            </Link>
          </div>
        </Card>

        {/* Customer Information + Primary Contact */}
        <div className={styles.detailGrid}>
          <Card padding="md">
            <h3
              style={{
                margin: "0 0 16px",
                fontSize: "15px",
                fontWeight: 700,
                color: "var(--color-text-heading)",
              }}
            >
              Customer information
            </h3>
            <dl
              style={{
                margin: 0,
                display: "flex",
                flexDirection: "column",
                gap: "14px",
              }}
            >
              <DetailRow label="Customer name" value={customer.name} />
              <DetailRow label="Customer reference" value={customer.code} />
              <DetailRow
                label="Status"
                value={customer.status === "ACTIVE" ? "Active" : "Inactive"}
              />
              <DetailRow
                label="Registered address"
                value={
                  registeredAddress ? (
                    <span style={{ whiteSpace: "pre-line" }}>
                      {registeredAddress}
                    </span>
                  ) : (
                    "—"
                  )
                }
              />
            </dl>
          </Card>

          <Card padding="md">
            <h3
              style={{
                margin: "0 0 16px",
                fontSize: "15px",
                fontWeight: 700,
                color: "var(--color-text-heading)",
              }}
            >
              Primary contact
            </h3>
            <dl
              style={{
                margin: 0,
                display: "flex",
                flexDirection: "column",
                gap: "14px",
              }}
            >
              <DetailRow label="Contact name" value={customer.contactName} />
              <DetailRow label="Email address" value={customer.email} />
              <DetailRow
                label="Phone number"
                value={customer.phone || "—"}
              />
              <DetailRow
                label="Contact role"
                value={customer.contactRole || "—"}
              />
            </dl>
          </Card>
        </div>

        {/* Related Locations Section */}
        <RelatedRecordsSection
          title="Service locations"
          description={locationSummary}
          actions={
            <>
              <Link
                href={CUSTOMER_ROUTES.LOCATIONS(customer.id)}
                style={{ textDecoration: "none" }}
              >
                <Button variant="primary" size="compact">
                  View all locations
                </Button>
              </Link>
              {permissions.canManageLocations && (
                <Link
                  href={CUSTOMER_ROUTES.CREATE_LOCATION(customer.id)}
                  style={{ textDecoration: "none" }}
                >
                  <Button variant="secondary" size="compact">
                    Create Location
                  </Button>
                </Link>
              )}
            </>
          }
        >
          {locations.length === 0 ? (
            <EmptyState
              title="No service locations yet"
              description={`${customer.name} has no locations. Create one when you're ready.`}
            />
          ) : null}
        </RelatedRecordsSection>

        <p
          style={{
            margin: 0,
            fontSize: "var(--text-caption-size)",
            color: "var(--color-text-muted)",
          }}
        >
          Created {formatUtcDate(customer.createdAt)} · Updated{" "}
          {formatUtcDate(customer.updatedAt)} by {customer.updatedBy}
        </p>
      </div>

      <StatusConfirmationModal
        open={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        onConfirm={handleToggleStatus}
        loading={isUpdatingStatus}
        variant={customer.status === "ACTIVE" ? "danger" : "primary"}
        title={
          customer.status === "ACTIVE"
            ? `Deactivate ${customer.name}?`
            : `Activate ${customer.name}?`
        }
        description={
          customer.status === "ACTIVE"
            ? "This customer will be marked Inactive across the organization workspace."
            : "This customer will be marked Active and available to your team."
        }
        confirmLabel={
          customer.status === "ACTIVE"
            ? "Confirm deactivation"
            : "Confirm activation"
        }
      />
    </div>
  );
}
