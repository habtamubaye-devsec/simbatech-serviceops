"use client";

import { useCallback, useEffect, useState } from "react";
import { CUSTOMER_MESSAGES } from "@/constants/customer";
import { locationService } from "@/services/location.service";
import { OrganizationWorkspaceError } from "@/services/organization-workspace.service";
import type { CustomerLocation } from "@/types/customer";

export function useCustomerLocations(
  organizationId: string,
  customerId: string
) {
  const [locations, setLocations] = useState<CustomerLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNotFound(false);
    try {
      const list = await locationService.getLocations(
        organizationId,
        customerId
      );
      setLocations(list);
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
    locationService
      .getLocations(organizationId, customerId)
      .then((list) => {
        if (active) setLocations(list);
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

  return { locations, loading, error, notFound, refresh };
}
