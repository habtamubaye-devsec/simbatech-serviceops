"use client";

import { useCallback, useEffect, useState } from "react";
import { CUSTOMER_MESSAGES } from "@/constants/customer";
import { customerService } from "@/services/customer.service";
import { OrganizationWorkspaceError } from "@/services/organization-workspace.service";
import type {
  CustomerPayload,
  CustomerRecord,
  CustomerStatus,
} from "@/types/customer";

export function useCustomer(organizationId: string, customerId: string) {
  const [customer, setCustomer] = useState<CustomerRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNotFound(false);
    try {
      const record = await customerService.getCustomer(
        organizationId,
        customerId
      );
      setCustomer(record);
    } catch (err) {
      if (err instanceof OrganizationWorkspaceError && err.code === "NOT_FOUND") {
        setNotFound(true);
        setError(err.message);
      } else {
        setError(CUSTOMER_MESSAGES.CUSTOMER_LOAD_ERROR);
      }
    } finally {
      setLoading(false);
    }
  }, [organizationId, customerId]);

  useEffect(() => {
    let active = true;
    customerService
      .getCustomer(organizationId, customerId)
      .then((record) => {
        if (active) setCustomer(record);
      })
      .catch((err) => {
        if (!active) return;
        if (
          err instanceof OrganizationWorkspaceError &&
          err.code === "NOT_FOUND"
        ) {
          setNotFound(true);
          setError(err.message);
        } else {
          setError(CUSTOMER_MESSAGES.CUSTOMER_LOAD_ERROR);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [organizationId, customerId]);

  const updateCustomer = useCallback(
    async (payload: CustomerPayload, actorName?: string) => {
      const updated = await customerService.updateCustomer(
        organizationId,
        customerId,
        payload,
        actorName
      );
      setCustomer(updated);
      return updated;
    },
    [organizationId, customerId]
  );

  const updateStatus = useCallback(
    async (status: CustomerStatus, actorName?: string) => {
      const updated = await customerService.updateCustomerStatus(
        organizationId,
        customerId,
        status,
        actorName
      );
      setCustomer(updated);
      return updated;
    },
    [organizationId, customerId]
  );

  return {
    customer,
    loading,
    error,
    notFound,
    refresh,
    updateCustomer,
    updateStatus,
  };
}
