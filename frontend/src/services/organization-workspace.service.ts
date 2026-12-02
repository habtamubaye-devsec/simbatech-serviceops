import { API_BASE_URL, DEMO_MODE } from "@/constants/auth";
import { ORGANIZATION_MESSAGES } from "@/constants/organization";
import { simulateDemoDelay } from "@/data/demo/auth/login";
import { buildOrganizationDashboard } from "@/data/demo/organization/dashboard";
import { demoOrganizationStore } from "@/data/demo/organization/store";
import { validateEmail } from "@/utils/validation";
import type {
  OrganizationDashboardData,
  OrganizationProfileData,
  UpdateOrganizationProfilePayload,
} from "@/types/organization";

export class OrganizationWorkspaceError extends Error {
  readonly code: "VALIDATION_ERROR" | "NOT_FOUND" | "SERVER_ERROR";
  readonly fieldErrors?: Record<string, string>;

  constructor(
    code: OrganizationWorkspaceError["code"],
    message: string,
    fieldErrors?: Record<string, string>
  ) {
    super(message);
    this.name = "OrganizationWorkspaceError";
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

export async function tenantApiFetch<T>(
  organizationId: string,
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(
    `${API_BASE_URL}/organizations/${encodeURIComponent(organizationId)}${path}`,
    {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers ?? {}),
      },
    }
  );
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new OrganizationWorkspaceError(
      response.status === 400 || response.status === 422
        ? "VALIDATION_ERROR"
        : response.status === 404
          ? "NOT_FOUND"
          : "SERVER_ERROR",
      (data && typeof data.message === "string" && data.message) ||
        ORGANIZATION_MESSAGES.SAVE_ERROR,
      data?.fieldErrors
    );
  }
  return data as T;
}

export interface OrganizationWorkspaceService {
  getDashboard(organizationId: string): Promise<OrganizationDashboardData>;
  getProfile(organizationId: string): Promise<OrganizationProfileData>;
  updateProfile(
    organizationId: string,
    payload: UpdateOrganizationProfilePayload
  ): Promise<OrganizationProfileData>;
}

class DemoOrganizationWorkspaceService implements OrganizationWorkspaceService {
  async getDashboard(
    organizationId: string
  ): Promise<OrganizationDashboardData> {
    await simulateDemoDelay(260);
    const tenant = demoOrganizationStore.getTenant(organizationId);
    return buildOrganizationDashboard(
      tenant.profile,
      tenant.categories,
      tenant.priorities,
      tenant.schedule
    );
  }

  async getProfile(organizationId: string): Promise<OrganizationProfileData> {
    await simulateDemoDelay(240);
    const tenant = demoOrganizationStore.getTenant(organizationId);
    return { ...tenant.profile };
  }

  async updateProfile(
    organizationId: string,
    payload: UpdateOrganizationProfilePayload
  ): Promise<OrganizationProfileData> {
    await simulateDemoDelay(480);
    const fieldErrors: Record<string, string> = {};

    if (!payload.name.trim()) {
      fieldErrors.name = "Enter an organization name.";
    }
    const emailErr = validateEmail(payload.email);
    if (emailErr) {
      fieldErrors.email = emailErr;
    }

    if (Object.keys(fieldErrors).length > 0) {
      throw new OrganizationWorkspaceError(
        "VALIDATION_ERROR",
        "Check the highlighted fields and try again.",
        fieldErrors
      );
    }

    if (payload.name.trim().toLowerCase() === "error test") {
      throw new OrganizationWorkspaceError(
        "SERVER_ERROR",
        ORGANIZATION_MESSAGES.SAVE_ERROR
      );
    }

    const tenant = demoOrganizationStore.getTenant(organizationId);
    tenant.profile = {
      ...tenant.profile,
      name: payload.name.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      website: payload.website.trim(),
      address: payload.address.trim(),
      cityCountry: payload.cityCountry.trim(),
      about: payload.about.trim(),
    };
    tenant.settings.displayName = tenant.profile.name;

    return { ...tenant.profile };
  }
}

class ApiOrganizationWorkspaceService implements OrganizationWorkspaceService {
  getDashboard(organizationId: string): Promise<OrganizationDashboardData> {
    return tenantApiFetch<OrganizationDashboardData>(
      organizationId,
      "/dashboard"
    );
  }

  getProfile(organizationId: string): Promise<OrganizationProfileData> {
    return tenantApiFetch<OrganizationProfileData>(organizationId, "/profile");
  }

  updateProfile(
    organizationId: string,
    payload: UpdateOrganizationProfilePayload
  ): Promise<OrganizationProfileData> {
    return tenantApiFetch<OrganizationProfileData>(organizationId, "/profile", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  }
}

export const organizationWorkspaceService: OrganizationWorkspaceService =
  DEMO_MODE
    ? new DemoOrganizationWorkspaceService()
    : new ApiOrganizationWorkspaceService();
