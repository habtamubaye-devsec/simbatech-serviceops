"use client";

import { useCallback, useEffect, useState } from "react";
import { PLATFORM_MESSAGES } from "@/constants/platform";
import { securityEventService } from "@/services/security-event.service";
import type { PlatformSecurityEvent } from "@/types/platform";

export function useSecurityEvents() {
  const [events, setEvents] = useState<PlatformSecurityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await securityEventService.listSecurityEvents();
      setEvents(data);
    } catch {
      setError(PLATFORM_MESSAGES.LOAD_ERROR);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    securityEventService
      .listSecurityEvents()
      .then((data) => {
        if (active) setEvents(data);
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

  return { events, loading, error, refresh };
}
