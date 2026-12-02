"use client";

import { useCallback, useEffect, useState } from "react";
import { PLATFORM_MESSAGES } from "@/constants/platform";
import { platformSettingsService } from "@/services/platform-settings.service";
import type { PlatformSettingsData } from "@/types/platform";

export function usePlatformSettings() {
  const [settings, setSettings] = useState<PlatformSettingsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await platformSettingsService.getSettings();
      setSettings(data);
    } catch {
      setError(PLATFORM_MESSAGES.LOAD_ERROR);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    platformSettingsService
      .getSettings()
      .then((data) => {
        if (active) setSettings(data);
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

  const saveSettings = useCallback(async (next: PlatformSettingsData) => {
    const saved = await platformSettingsService.saveSettings(next);
    setSettings(saved);
    return saved;
  }, []);

  return { settings, loading, error, refresh, saveSettings };
}
