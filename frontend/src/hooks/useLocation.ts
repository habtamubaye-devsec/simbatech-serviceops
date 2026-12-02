"use client";

import { useCallback, useEffect, useState } from "react";
import { CUSTOMER_MESSAGES } from "@/constants/customer";
import { locationService } from "@/services/location.service";
import { OrganizationWorkspaceError } from "@/services/organization-workspace.service";
import type {
  CustomerLocation,
  CustomerLocationPayload,
} from "@/types/customer";

export function useLocation(
  organizationId: string,
  customerId: string,
  locationId: string
) {
  const [location, setLocation] = useState<CustomerLocation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNotFound(false);
    try {
      const record = await locationService.getLocation(
        organizationId,
        customerId,
        locationId
      );
      setLocation(record);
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
  }, [organizationId, customerId, locationId]);

  useEffect(() => {
    let active = true;
    locationService
      .getLocation(organizationId, customerId, locationId)
      .then((record) => {
        if (active) setLocation(record);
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
  }, [organizationId, customerId, locationId]);

  const updateLocation = useCallback(
    async (payload: CustomerLocationPayload, actorName?: string) => {
      const updated = await locationService.updateLocation(
        organizationId,
        customerId,
        locationId,
        payload,
        actorName
      );
      setLocation(updated);
      return updated;
    },
    [organizationId, customerId, locationId]
  );

  return { location, loading, error, notFound, refresh, updateLocation };
}
