
import { DEMO_MODE } from "@/constants/auth";
import { ORGANIZATION_MESSAGES } from "@/constants/organization";
import { simulateDemoDelay } from "@/data/demo/auth/login";
import { demoOrganizationStore } from "@/data/demo/organization/store";
import type { OrganizationSettingsData } from "@/types/organization";
import {
  OrganizationWorkspaceError,
  tenantApiFetch,
} from "./organization-workspace.service";

export interface OrganizationSettingsService {
  getSettings(organizationId: string): Promise<OrganizationSettingsData>;
  updateSettings(
    organizationId: string,
    payload: Omit<OrganizationSettingsData, "organizationId">
  ): Promise<OrganizationSettingsData>;
}

class DemoOrganizationSettingsService implements OrganizationSettingsService {
  async getSettings(organizationId: string): Promise<OrganizationSettingsData> {
    await simulateDemoDelay(240);
    const tenant = demoOrganizationStore.getTenant(organizationId);
    return { ...tenant.settings };
  }

  async updateSettings(
    organizationId: string,
    payload: Omit<OrganizationSettingsData, "organizationId">
  ): Promise<OrganizationSettingsData> {
    await simulateDemoDelay(450);

    if (!payload.displayName.trim()) {
      throw new OrganizationWorkspaceError(
        "VALIDATION_ERROR",
        "Enter an organization display name.",
        { displayName: "Enter an organization display name." }
      );
    }

    if (payload.displayName.trim().toLowerCase() === "error test") {
      throw new OrganizationWorkspaceError(
        "SERVER_ERROR",
        ORGANIZATION_MESSAGES.SAVE_ERROR
      );
    }

    const tenant = demoOrganizationStore.getTenant(organizationId);
    tenant.settings = {
      organizationId,
      displayName: payload.displayName.trim(),
      timeZone: payload.timeZone,
      dateFormat: payload.dateFormat,
    };
    tenant.profile.name = tenant.settings.displayName;
    tenant.schedule.timeZone = tenant.settings.timeZone;

    return { ...tenant.settings };
  }
}

class ApiOrganizationSettingsService implements OrganizationSettingsService {
  getSettings(organizationId: string): Promise<OrganizationSettingsData> {
    return tenantApiFetch<OrganizationSettingsData>(organizationId, "/settings");
  }

  updateSettings(
    organizationId: string,
    payload: Omit<OrganizationSettingsData, "organizationId">
  ): Promise<OrganizationSettingsData> {
    return tenantApiFetch<OrganizationSettingsData>(
      organizationId,
      "/settings",
      {
        method: "PUT",
        body: JSON.stringify(payload),
      }
    );
  }
}

export const organizationSettingsService: OrganizationSettingsService =
  DEMO_MODE
    ? new DemoOrganizationSettingsService()
    : new ApiOrganizationSettingsService();
