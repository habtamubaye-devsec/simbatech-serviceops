"use client";

import { useCallback, useEffect, useState } from "react";
import { ORGANIZATION_MESSAGES } from "@/constants/organization";
import { organizationWorkspaceService } from "@/services/organization-workspace.service";
import type {
  OrganizationProfileData,
  UpdateOrganizationProfilePayload,
} from "@/types/organization";

export function useOrganizationProfile(organizationId: string) {
  const [profile, setProfile] = useState<OrganizationProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await organizationWorkspaceService.getProfile(organizationId);
      setProfile(data);
    } catch {
      setError(ORGANIZATION_MESSAGES.LOAD_ERROR);
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    let active = true;
    organizationWorkspaceService
      .getProfile(organizationId)
      .then((data) => {
        if (active) setProfile(data);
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

  const updateProfile = useCallback(
    async (payload: UpdateOrganizationProfilePayload) => {
      const updated = await organizationWorkspaceService.updateProfile(
        organizationId,
        payload
      );
      setProfile(updated);
      return updated;
    },
    [organizationId]
  );

  return { profile, loading, error, refresh, updateProfile };
}
