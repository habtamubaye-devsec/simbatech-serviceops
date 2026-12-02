"use client";

import React from "react";
import Link from "next/link";
import { CUSTOMER_MESSAGES, CUSTOMER_ROUTES } from "@/constants/customer";
import { useCustomer } from "@/hooks/useCustomer";
import { useOrganizationContext } from "@/hooks/useOrganizationContext";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingState } from "@/components/common/LoadingState";
import { CustomerForm } from "./CustomerForm";

export function EditCustomerView({ customerId }: { customerId: string }) {
  const { organizationId } = useOrganizationContext();
  const { customer, loading, error, notFound, refresh } = useCustomer(
    organizationId,
    customerId
  );

  if (loading) {
    return (
      <Card padding="lg">
        <LoadingState message="Loading customer details..." />
      </Card>
    );
  }

  if (notFound || error || !customer) {
    return (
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
    );
  }

  return <CustomerForm mode="edit" customer={customer} />;
}
