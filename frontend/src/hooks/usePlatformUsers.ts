"use client";

import { useCallback, useEffect, useState } from "react";
import { PLATFORM_MESSAGES } from "@/constants/platform";
import { platformUserService } from "@/services/platform-user.service";
import type { PlatformUser } from "@/types/platform";

export function usePlatformUsers(currentUserEmail?: string) {
  const [users, setUsers] = useState<PlatformUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await platformUserService.listUsers(currentUserEmail);
      setUsers(list);
    } catch {
      setError(PLATFORM_MESSAGES.LOAD_ERROR);
    } finally {
      setLoading(false);
    }
  }, [currentUserEmail]);

  useEffect(() => {
    let active = true;
    platformUserService
      .listUsers(currentUserEmail)
      .then((list) => {
        if (active) setUsers(list);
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
  }, [currentUserEmail]);

  return { users, loading, error, refresh };
}
