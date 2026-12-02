"use client";

import { useCallback, useEffect, useState } from "react";
import { CUSTOMER_MESSAGES } from "@/constants/customer";
import { customerService } from "@/services/customer.service";
import type { CustomerRecord } from "@/types/customer";

export function useCustomers(organizationId: string) {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await customerService.getCustomers(organizationId);
      setCustomers(list);
    } catch {
      setError(CUSTOMER_MESSAGES.CUSTOMER_LOAD_ERROR);
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    let active = true;
    customerService
      .getCustomers(organizationId)
      .then((list) => {
        if (active) setCustomers(list);
      })
      .catch(() => {
        if (active) setError(CUSTOMER_MESSAGES.CUSTOMER_LOAD_ERROR);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [organizationId]);

  return { customers, loading, error, refresh };
}
