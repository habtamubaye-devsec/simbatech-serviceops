"use client";

import React from "react";
import Link from "next/link";
import { CUSTOMER_MESSAGES, CUSTOMER_ROUTES } from "@/constants/customer";
import { useCustomer } from "@/hooks/useCustomer";
import { useLocation } from "@/hooks/useLocation";
import { useOrganizationContext } from "@/hooks/useOrganizationContext";
import { formatUtcDate } from "@/utils/date";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { DetailRow } from "@/components/platform/DetailRow";
import { PageHeader } from "@/components/platform/PageHeader";
import { RelatedRecordsSection } from "./RelatedRecordsSection";
import styles from "./CustomerLayouts.module.css";

export function LocationDetailsView({
  customerId,
  locationId,
}: {
  customerId: string;
  locationId: string;
}) {
  const { organizationId, permissions } = useOrganizationContext();
  const { customer } = useCustomer(organizationId, customerId);
  const { location, loading, error, notFound, refresh } = useLocation(
    organizationId,
    customerId,
    locationId
  );

  if (loading) {
    return (
      <Card padding="lg">
        <LoadingState message="Loading location details..." />
      </Card>
    );
  }

  if (notFound || error || !location) {
    return (
      <div>
        <nav className={styles.breadcrumbLine} aria-label="Breadcrumb">
          <Link href={CUSTOMER_ROUTES.LIST}>Customers</Link>
          <span aria-hidden="true">/</span>
          <Link href={CUSTOMER_ROUTES.LOCATIONS(customerId)}>Locations</Link>
          <span aria-hidden="true">/</span>
          <span>Location Details</span>
        </nav>
        <Card padding="md">
          <ErrorState
            message={error ?? CUSTOMER_MESSAGES.LOCATION_NOT_FOUND}
            action={
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                {!notFound && (
                  <Button variant="secondary" size="compact" onClick={refresh}>
                    Try again
                  </Button>
                )}
                <Link
                  href={CUSTOMER_ROUTES.LOCATIONS(customerId)}
                  style={{ textDecoration: "none" }}
                >
                  <Button variant="primary" size="compact">
                    Back to locations
                  </Button>
                </Link>
              </div>
            }
          />
        </Card>
      </div>
    );
  }

  const customerName = customer?.name ?? "Customer";
  const formattedAddress = [
    location.streetAddress,
    [
      location.city,
      location.postalCode,
      location.country,
    ]
      .filter(Boolean)
      .join(", "),
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div>
      <nav className={styles.breadcrumbLine} aria-label="Breadcrumb">
        <Link href={CUSTOMER_ROUTES.LIST}>Customers</Link>
        <span aria-hidden="true">/</span>
        <Link href={CUSTOMER_ROUTES.DETAILS(customerId)}>{customerName}</Link>
        <span aria-hidden="true">/</span>
        <Link href={CUSTOMER_ROUTES.LOCATIONS(customerId)}>Locations</Link>
        <span aria-hidden="true">/</span>
        <span>{location.name}</span>
      </nav>

      <PageHeader
        eyebrow=""
        title={location.name}
        description="Location information and on-site contact details."
        action={
          permissions.canManageLocations ? (
            <Link
              href={CUSTOMER_ROUTES.EDIT_LOCATION(customerId, location.id)}
              style={{ textDecoration: "none" }}
            >
              <Button variant="secondary" size="compact">
                Edit Location
              </Button>
            </Link>
          ) : undefined
        }
      />

      <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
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
                LOCATION · {location.code}
              </div>
              <h2
                style={{
                  margin: "4px 0 8px",
                  fontSize: "20px",
                  fontWeight: 700,
                  color: "var(--color-text-heading)",
                }}
              >
                {customerName} / {location.name}
              </h2>
              <Link
                href={CUSTOMER_ROUTES.DETAILS(customerId)}
                style={{
                  fontSize: "13px",
                  fontWeight: 600,
                  color: "var(--color-accent)",
                }}
              >
                Customer: {customerName} →
              </Link>
            </div>

            <StatusBadge status={location.status} />
          </div>
        </Card>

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
              Location information
            </h3>
            <dl
              style={{
                margin: 0,
                display: "flex",
                flexDirection: "column",
                gap: "14px",
              }}
            >
              <DetailRow label="Location name" value={location.name} />
              <DetailRow label="Location reference" value={location.code} />
              <DetailRow label="Location type" value={location.type} />
              <DetailRow
                label="Service address"
                value={
                  <span style={{ whiteSpace: "pre-line" }}>
                    {formattedAddress}
                  </span>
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
              On-site contact
            </h3>
            <dl
              style={{
                margin: 0,
                display: "flex",
                flexDirection: "column",
                gap: "14px",
              }}
            >
              <DetailRow
                label="Contact name"
                value={location.contactName || "—"}
              />
              <DetailRow
                label="Email address"
                value={location.email || "—"}
              />
              <DetailRow label="Phone number" value={location.phone || "—"} />
              <DetailRow
                label="Access notes"
                value={location.accessNotes || "—"}
              />
            </dl>
          </Card>
        </div>

        <RelatedRecordsSection
          title={`Belongs to ${customerName}`}
          description={`This location is linked to customer ${
            customer?.code ?? customerId
          }.`}
          actions={
            <>
              <Link
                href={CUSTOMER_ROUTES.DETAILS(customerId)}
                style={{ textDecoration: "none" }}
              >
                <Button variant="primary" size="compact">
                  View Customer
                </Button>
              </Link>
              <Link
                href={CUSTOMER_ROUTES.LOCATIONS(customerId)}
                style={{ textDecoration: "none" }}
              >
                <Button variant="secondary" size="compact">
                  Back to locations
                </Button>
              </Link>
            </>
          }
        />

        <p
          style={{
            margin: 0,
            fontSize: "var(--text-caption-size)",
            color: "var(--color-text-muted)",
          }}
        >
          Created {formatUtcDate(location.createdAt)} · Updated{" "}
          {formatUtcDate(location.updatedAt)} by {location.updatedBy}
        </p>
      </div>
    </div>
  );
}
