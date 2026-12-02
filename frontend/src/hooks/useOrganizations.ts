"use client";

import { useCallback, useEffect, useState } from "react";
import { PLATFORM_MESSAGES } from "@/constants/platform";
import { organizationService } from "@/services/organization.service";
import type { PlatformOrganization } from "@/types/platform";

export function useOrganizations() {
  const [organizations, setOrganizations] = useState<PlatformOrganization[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await organizationService.listOrganizations();
      setOrganizations(list);
    } catch {
      setError(PLATFORM_MESSAGES.LOAD_ERROR);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    organizationService
      .listOrganizations()
      .then((list) => {
        if (active) setOrganizations(list);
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

  return { organizations, loading, error, refresh };
}
