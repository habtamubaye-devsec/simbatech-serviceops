"use client";

import { useCallback, useEffect, useState } from "react";
import { PLATFORM_MESSAGES } from "@/constants/platform";
import {
  organizationService,
  PlatformServiceError,
} from "@/services/organization.service";
import type {
  OrganizationStatus,
  PlatformOrganization,
  UpdateOrganizationPayload,
} from "@/types/platform";

export function useOrganization(id: string) {
  const [organization, setOrganization] =
    useState<PlatformOrganization | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const org = await organizationService.getOrganization(id);
      setOrganization(org);
    } catch (err) {
      setError(
        err instanceof PlatformServiceError
          ? err.message
          : PLATFORM_MESSAGES.LOAD_ERROR
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let active = true;
    organizationService
      .getOrganization(id)
      .then((org) => {
        if (active) setOrganization(org);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof PlatformServiceError
              ? err.message
              : PLATFORM_MESSAGES.LOAD_ERROR
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const updateOrganization = useCallback(
    async (
      payload: UpdateOrganizationPayload,
      actor?: { fullName: string; email: string }
    ) => {
      const updated = await organizationService.updateOrganization(
        id,
        payload,
        actor
      );
      setOrganization(updated);
      return updated;
    },
    [id]
  );

  const updateStatus = useCallback(
    async (
      status: OrganizationStatus,
      actor?: { fullName: string; email: string }
    ) => {
      const updated = await organizationService.updateOrganizationStatus(
        id,
        status,
        actor
      );
      setOrganization(updated);
      return updated;
    },
    [id]
  );

  return {
    organization,
    loading,
    error,
    refresh,
    updateOrganization,
    updateStatus,
  };
}
