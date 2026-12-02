"use client";

import { useCallback, useEffect, useState } from "react";
import { ORGANIZATION_MESSAGES } from "@/constants/organization";
import { organizationWorkspaceService } from "@/services/organization-workspace.service";
import type { OrganizationDashboardData } from "@/types/organization";

export function useOrganizationDashboard(organizationId: string) {
  const [data, setData] = useState<OrganizationDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const next = await organizationWorkspaceService.getDashboard(organizationId);
      setData(next);
    } catch {
      setError(ORGANIZATION_MESSAGES.LOAD_ERROR);
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    let active = true;
    organizationWorkspaceService
      .getDashboard(organizationId)
      .then((next) => {
        if (active) setData(next);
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

  return { data, loading, error, refresh };
}
