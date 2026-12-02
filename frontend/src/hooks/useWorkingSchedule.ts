"use client";

import { useCallback, useEffect, useState } from "react";
import { ORGANIZATION_MESSAGES } from "@/constants/organization";
import { scheduleService } from "@/services/schedule.service";
import type {
  WorkingScheduleData,
  WorkingScheduleDay,
} from "@/types/organization";

export function useWorkingSchedule(organizationId: string) {
  const [schedule, setSchedule] = useState<WorkingScheduleData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await scheduleService.getSchedule(organizationId);
      setSchedule(data);
    } catch {
      setError(ORGANIZATION_MESSAGES.LOAD_ERROR);
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    let active = true;
    scheduleService
      .getSchedule(organizationId)
      .then((data) => {
        if (active) setSchedule(data);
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

  const updateSchedule = useCallback(
    async (days: WorkingScheduleDay[]) => {
      const updated = await scheduleService.updateSchedule(organizationId, days);
      setSchedule(updated);
      return updated;
    },
    [organizationId]
  );

  return { schedule, loading, error, refresh, updateSchedule };
}
