"use client";

import React from "react";
import Link from "next/link";
import { CUSTOMER_MESSAGES, CUSTOMER_ROUTES } from "@/constants/customer";
import { useCustomer } from "@/hooks/useCustomer";
import { useLocation } from "@/hooks/useLocation";
import { useOrganizationContext } from "@/hooks/useOrganizationContext";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { LocationForm } from "./LocationForm";

export function CreateLocationView({ customerId }: { customerId: string }) {
  const { organizationId } = useOrganizationContext();
  const { customer, loading, error, notFound, refresh } = useCustomer(
    organizationId,
    customerId
  );

  if (loading) {
    return (
      <Card padding="lg">
        <LoadingState message="Loading customer context..." />
      </Card>
    );
  }

  if (notFound || error || !customer) {
    return (
      <Card padding="md">
        <ErrorState
          message={error ?? CUSTOMER_MESSAGES.CUSTOMER_NOT_FOUND}
          action={
            <div style={{ display: "flex", gap: "10px" }}>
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
    );
  }

  return <LocationForm mode="create" customer={customer} />;
}

export function EditLocationView({
  customerId,
  locationId,
}: {
  customerId: string;
  locationId: string;
}) {
  const { organizationId } = useOrganizationContext();
  const {
    customer,
    loading: customerLoading,
    notFound: customerNotFound,
  } = useCustomer(organizationId, customerId);
  const {
    location,
    loading: locationLoading,
    error,
    notFound: locationNotFound,
    refresh,
  } = useLocation(organizationId, customerId, locationId);

  if (customerLoading || locationLoading) {
    return (
      <Card padding="lg">
        <LoadingState message="Loading location details..." />
      </Card>
    );
  }

  if (customerNotFound || !customer) {
    return (
      <Card padding="md">
        <ErrorState
          message={CUSTOMER_MESSAGES.CUSTOMER_NOT_FOUND}
          action={
            <Link
              href={CUSTOMER_ROUTES.LIST}
              style={{ textDecoration: "none" }}
            >
              <Button variant="primary" size="compact">
                Return to Customers
              </Button>
            </Link>
          }
        />
      </Card>
    );
  }

  if (locationNotFound || error || !location) {
    return (
      <Card padding="md">
        <ErrorState
          message={error ?? CUSTOMER_MESSAGES.LOCATION_NOT_FOUND}
          action={
            <div style={{ display: "flex", gap: "10px" }}>
              {!locationNotFound && (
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
    );
  }

  return <LocationForm mode="edit" customer={customer} location={location} />;
}
