"use client";

import { useCallback, useEffect, useState } from "react";
import { ORGANIZATION_MESSAGES } from "@/constants/organization";
import { serviceCategoryService } from "@/services/service-category.service";
import type {
  ServiceCategory,
  ServiceCategoryPayload,
} from "@/types/organization";

export function useServiceCategories(organizationId: string) {
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await serviceCategoryService.listCategories(organizationId);
      setCategories(list);
    } catch {
      setError(ORGANIZATION_MESSAGES.LOAD_ERROR);
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    let active = true;
    serviceCategoryService
      .listCategories(organizationId)
      .then((list) => {
        if (active) setCategories(list);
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

  const createCategory = useCallback(
    async (payload: ServiceCategoryPayload) => {
      const created = await serviceCategoryService.createCategory(
        organizationId,
        payload
      );
      setCategories((prev) => [...prev, created]);
      return created;
    },
    [organizationId]
  );

  const updateCategory = useCallback(
    async (categoryId: string, payload: ServiceCategoryPayload) => {
      const updated = await serviceCategoryService.updateCategory(
        organizationId,
        categoryId,
        payload
      );
      setCategories((prev) =>
        prev.map((c) => (c.id === categoryId ? updated : c))
      );
      return updated;
    },
    [organizationId]
  );

  return {
    categories,
    loading,
    error,
    refresh,
    createCategory,
    updateCategory,
  };
}
