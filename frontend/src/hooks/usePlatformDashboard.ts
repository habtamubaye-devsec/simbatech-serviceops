"use client";

import { useCallback, useEffect, useState } from "react";
import { PLATFORM_MESSAGES } from "@/constants/platform";
import { organizationService } from "@/services/organization.service";
import type { PlatformDashboardSummary } from "@/types/platform";

export function usePlatformDashboard() {
  const [data, setData] = useState<PlatformDashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const summary = await organizationService.getDashboardSummary();
      setData(summary);
    } catch {
      setError(PLATFORM_MESSAGES.LOAD_ERROR);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    organizationService
      .getDashboardSummary()
      .then((summary) => {
        if (active) setData(summary);
      })
      .catch(() => {
        if (active) setError(PLATFORM_MESSAGES.LOAD_ERROR);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { data, loading, error, refresh: load };
}
