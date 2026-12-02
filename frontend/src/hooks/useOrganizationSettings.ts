"use client";

import { useCallback, useEffect, useState } from "react";
import { ORGANIZATION_MESSAGES } from "@/constants/organization";
import { organizationSettingsService } from "@/services/organization-settings.service";
import type { OrganizationSettingsData } from "@/types/organization";

export function useOrganizationSettings(organizationId: string) {
  const [settings, setSettings] = useState<OrganizationSettingsData | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await organizationSettingsService.getSettings(organizationId);
      setSettings(data);
    } catch {
      setError(ORGANIZATION_MESSAGES.LOAD_ERROR);
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    let active = true;
    organizationSettingsService
      .getSettings(organizationId)
      .then((data) => {
        if (active) setSettings(data);
      })
      .catch(() => {
        if (active) setError(ORGANIZATION_MESSAGES.LOAD_ERROR);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [organizationId]);

  const updateSettings = useCallback(
    async (payload: Omit<OrganizationSettingsData, "organizationId">) => {
      const updated = await organizationSettingsService.updateSettings(
        organizationId,
        payload
      );
      setSettings(updated);
      return updated;
    },
    [organizationId]
  );

  return { settings, loading, error, refresh, updateSettings };
}
