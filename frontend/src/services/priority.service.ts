import { DEMO_MODE } from "@/constants/auth";
import { ORGANIZATION_MESSAGES } from "@/constants/organization";
import { simulateDemoDelay } from "@/data/demo/auth/login";
import { demoOrganizationStore } from "@/data/demo/organization/store";
import type {
  ServicePriority,
  UpdatePriorityPayload,
} from "@/types/organization";
import {
  OrganizationWorkspaceError,
  tenantApiFetch,
} from "./organization-workspace.service";

export interface PriorityService {
  listPriorities(organizationId: string): Promise<ServicePriority[]>;
  updatePriority(
    organizationId: string,
    priorityId: string,
    payload: UpdatePriorityPayload
  ): Promise<ServicePriority>;
}

class DemoPriorityService implements PriorityService {
  async listPriorities(organizationId: string): Promise<ServicePriority[]> {
    await simulateDemoDelay(240);
    const tenant = demoOrganizationStore.getTenant(organizationId);
    return tenant.priorities.map((p) => ({ ...p }));
  }

  async updatePriority(
    organizationId: string,
    priorityId: string,
    payload: UpdatePriorityPayload
  ): Promise<ServicePriority> {
    await simulateDemoDelay(450);
    const trimmed = payload.name.trim();
    if (!trimmed) {
      throw new OrganizationWorkspaceError(
        "VALIDATION_ERROR",
        ORGANIZATION_MESSAGES.PRIORITY_NAME_REQUIRED,
        { name: ORGANIZATION_MESSAGES.PRIORITY_NAME_REQUIRED }
      );
    }

    if (trimmed.toLowerCase() === "error test") {
      throw new OrganizationWorkspaceError(
        "SERVER_ERROR",
        ORGANIZATION_MESSAGES.SAVE_ERROR
      );
    }

    const tenant = demoOrganizationStore.getTenant(organizationId);
    const idx = tenant.priorities.findIndex((p) => p.id === priorityId);
    if (idx === -1) {
      throw new OrganizationWorkspaceError(
        "NOT_FOUND",
        "Priority level not found."
      );
    }

    const duplicate = tenant.priorities.some(
      (p) =>
        p.id !== priorityId && p.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) {
      throw new OrganizationWorkspaceError(
        "VALIDATION_ERROR",
        ORGANIZATION_MESSAGES.PRIORITY_DUPLICATE,
        { name: ORGANIZATION_MESSAGES.PRIORITY_DUPLICATE }
      );
    }

    const updated: ServicePriority = {
      ...tenant.priorities[idx],
      name: trimmed,
      description: payload.description.trim(),
    };
    tenant.priorities[idx] = updated;

    return { ...updated };
  }
}

class ApiPriorityService implements PriorityService {
  listPriorities(organizationId: string): Promise<ServicePriority[]> {
    return tenantApiFetch<ServicePriority[]>(organizationId, "/priorities");
  }

  updatePriority(
    organizationId: string,
    priorityId: string,
    payload: UpdatePriorityPayload
  ): Promise<ServicePriority> {
    return tenantApiFetch<ServicePriority>(
      organizationId,
      `/priorities/${encodeURIComponent(priorityId)}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );
  }
}

export const priorityService: PriorityService = DEMO_MODE
  ? new DemoPriorityService()
  : new ApiPriorityService();
