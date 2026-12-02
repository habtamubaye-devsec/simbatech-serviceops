"use client";

import { useCallback, useEffect, useState } from "react";
import { ORGANIZATION_MESSAGES } from "@/constants/organization";
import { priorityService } from "@/services/priority.service";
import type {
  ServicePriority,
  UpdatePriorityPayload,
} from "@/types/organization";

export function usePriorities(organizationId: string) {
  const [priorities, setPriorities] = useState<ServicePriority[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await priorityService.listPriorities(organizationId);
      setPriorities(list);
    } catch {
      setError(ORGANIZATION_MESSAGES.LOAD_ERROR);
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    let active = true;
    priorityService
      .listPriorities(organizationId)
      .then((list) => {
        if (active) setPriorities(list);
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

  const updatePriority = useCallback(
    async (priorityId: string, payload: UpdatePriorityPayload) => {
      const updated = await priorityService.updatePriority(
        organizationId,
        priorityId,
        payload
      );
      setPriorities((prev) =>
        prev.map((p) => (p.id === priorityId ? updated : p))
      );
      return updated;
    },
    [organizationId]
  );

  return { priorities, loading, error, refresh, updatePriority };
}
