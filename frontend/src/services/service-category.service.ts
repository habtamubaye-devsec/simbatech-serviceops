import { DEMO_MODE } from "@/constants/auth";
import { ORGANIZATION_MESSAGES } from "@/constants/organization";
import { simulateDemoDelay } from "@/data/demo/auth/login";
import { demoOrganizationStore } from "@/data/demo/organization/store";
import type {
  ServiceCategory,
  ServiceCategoryPayload,
} from "@/types/organization";
import {
  OrganizationWorkspaceError,
  tenantApiFetch,
} from "./organization-workspace.service";

export interface ServiceCategoryService {
  listCategories(organizationId: string): Promise<ServiceCategory[]>;
  createCategory(
    organizationId: string,
    payload: ServiceCategoryPayload
  ): Promise<ServiceCategory>;
  updateCategory(
    organizationId: string,
    categoryId: string,
    payload: ServiceCategoryPayload
  ): Promise<ServiceCategory>;
}

class DemoServiceCategoryService implements ServiceCategoryService {
  async listCategories(organizationId: string): Promise<ServiceCategory[]> {
    await simulateDemoDelay(240);
    const tenant = demoOrganizationStore.getTenant(organizationId);
    return tenant.categories.map((c) => ({ ...c }));
  }

  async createCategory(
    organizationId: string,
    payload: ServiceCategoryPayload
  ): Promise<ServiceCategory> {
    await simulateDemoDelay(450);
    const trimmed = payload.name.trim();
    if (!trimmed) {
      throw new OrganizationWorkspaceError(
        "VALIDATION_ERROR",
        ORGANIZATION_MESSAGES.CATEGORY_NAME_REQUIRED,
        { name: ORGANIZATION_MESSAGES.CATEGORY_NAME_REQUIRED }
      );
    }

    if (trimmed.toLowerCase() === "error test") {
      throw new OrganizationWorkspaceError(
        "SERVER_ERROR",
        ORGANIZATION_MESSAGES.SAVE_ERROR
      );
    }

    const tenant = demoOrganizationStore.getTenant(organizationId);
    const duplicate = tenant.categories.some(
      (c) => c.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) {
      throw new OrganizationWorkspaceError(
        "VALIDATION_ERROR",
        ORGANIZATION_MESSAGES.CATEGORY_DUPLICATE,
        { name: ORGANIZATION_MESSAGES.CATEGORY_DUPLICATE }
      );
    }

    const created: ServiceCategory = {
      id: `cat-${String(tenant.nextCategorySeq).padStart(3, "0")}`,
      organizationId,
      name: trimmed,
      description: payload.description.trim(),
      status: payload.status ?? "ACTIVE",
    };
    tenant.nextCategorySeq += 1;
    tenant.categories = [...tenant.categories, created];

    return { ...created };
  }

  async updateCategory(
    organizationId: string,
    categoryId: string,
    payload: ServiceCategoryPayload
  ): Promise<ServiceCategory> {
    await simulateDemoDelay(450);
    const trimmed = payload.name.trim();
    if (!trimmed) {
      throw new OrganizationWorkspaceError(
        "VALIDATION_ERROR",
        ORGANIZATION_MESSAGES.CATEGORY_NAME_REQUIRED,
        { name: ORGANIZATION_MESSAGES.CATEGORY_NAME_REQUIRED }
      );
    }

    if (trimmed.toLowerCase() === "error test") {
      throw new OrganizationWorkspaceError(
        "SERVER_ERROR",
        ORGANIZATION_MESSAGES.SAVE_ERROR
      );
    }

    const tenant = demoOrganizationStore.getTenant(organizationId);
    const idx = tenant.categories.findIndex((c) => c.id === categoryId);
    if (idx === -1) {
      throw new OrganizationWorkspaceError(
        "NOT_FOUND",
        "Service category not found."
      );
    }

    const duplicate = tenant.categories.some(
      (c) =>
        c.id !== categoryId && c.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) {
      throw new OrganizationWorkspaceError(
        "VALIDATION_ERROR",
        ORGANIZATION_MESSAGES.CATEGORY_DUPLICATE,
        { name: ORGANIZATION_MESSAGES.CATEGORY_DUPLICATE }
      );
    }

    const updated: ServiceCategory = {
      ...tenant.categories[idx],
      name: trimmed,
      description: payload.description.trim(),
      status: payload.status ?? tenant.categories[idx].status,
    };
    tenant.categories[idx] = updated;

    return { ...updated };
  }
}

class ApiServiceCategoryService implements ServiceCategoryService {
  listCategories(organizationId: string): Promise<ServiceCategory[]> {
    return tenantApiFetch<ServiceCategory[]>(
      organizationId,
      "/service-categories"
    );
  }

  createCategory(
    organizationId: string,
    payload: ServiceCategoryPayload
  ): Promise<ServiceCategory> {
    return tenantApiFetch<ServiceCategory>(
      organizationId,
      "/service-categories",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  }

  updateCategory(
    organizationId: string,
    categoryId: string,
    payload: ServiceCategoryPayload
  ): Promise<ServiceCategory> {
    return tenantApiFetch<ServiceCategory>(
      organizationId,
      `/service-categories/${encodeURIComponent(categoryId)}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );
  }
}

export const serviceCategoryService: ServiceCategoryService = DEMO_MODE
  ? new DemoServiceCategoryService()
  : new ApiServiceCategoryService();
