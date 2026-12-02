import { API_BASE_URL, DEMO_MODE } from "@/constants/auth";
import { PLATFORM_MESSAGES } from "@/constants/platform";
import { buildDashboardSummary } from "@/data/demo/platform/dashboard";
import { demoPlatformStore } from "@/data/demo/platform/store";
import { simulateDemoDelay } from "@/data/demo/auth/login";
import type {
  CreateOrganizationPayload,
  OrganizationStatus,
  PlatformDashboardSummary,
  PlatformOrganization,
  UpdateOrganizationPayload,
} from "@/types/platform";

export class PlatformServiceError extends Error {
  readonly code: "VALIDATION_ERROR" | "NOT_FOUND" | "UNAUTHORIZED" | "SERVER_ERROR";

  constructor(
    code: PlatformServiceError["code"],
    message: string
  ) {
    super(message);
    this.name = "PlatformServiceError";
    this.code = code;
  }
}

export interface OrganizationService {
  getDashboardSummary(): Promise<PlatformDashboardSummary>;
  listOrganizations(): Promise<PlatformOrganization[]>;
  getOrganization(id: string): Promise<PlatformOrganization>;
  createOrganization(
    payload: CreateOrganizationPayload,
    actor?: { fullName: string; email: string }
  ): Promise<PlatformOrganization>;
  updateOrganization(
    id: string,
    payload: UpdateOrganizationPayload,
    actor?: { fullName: string; email: string }
  ): Promise<PlatformOrganization>;
  updateOrganizationStatus(
    id: string,
    status: OrganizationStatus,
    actor?: { fullName: string; email: string }
  ): Promise<PlatformOrganization>;
}

class DemoOrganizationService implements OrganizationService {
  async getDashboardSummary(): Promise<PlatformDashboardSummary> {
    await simulateDemoDelay(260);
    return buildDashboardSummary(
      demoPlatformStore.organizations,
      demoPlatformStore.auditLogs
    );
  }

  async listOrganizations(): Promise<PlatformOrganization[]> {
    await simulateDemoDelay(280);
    return demoPlatformStore.organizations.map((o) => ({ ...o }));
  }

  async getOrganization(id: string): Promise<PlatformOrganization> {
    await simulateDemoDelay(220);
    const found = demoPlatformStore.organizations.find((o) => o.id === id);
    if (!found) {
      throw new PlatformServiceError(
        "NOT_FOUND",
        PLATFORM_MESSAGES.ORG_NOT_FOUND
      );
    }
    return { ...found };
  }

  async createOrganization(
    payload: CreateOrganizationPayload,
    actor = {
      fullName: "Amara Okafor",
      email: "amara.okafor@simbatech.com",
    }
  ): Promise<PlatformOrganization> {
    await simulateDemoDelay(500);
    const trimmed = payload.name.trim();

    if (!trimmed) {
      throw new PlatformServiceError(
        "VALIDATION_ERROR",
        PLATFORM_MESSAGES.ORG_NAME_REQUIRED
      );
    }

    if (trimmed.toLowerCase() === "error test") {
      throw new PlatformServiceError(
        "SERVER_ERROR",
        PLATFORM_MESSAGES.ORG_CREATE_ERROR
      );
    }

    const now = new Date().toISOString();
    const { id, code } = demoPlatformStore.nextOrgIdentifiers();
    const created: PlatformOrganization = {
      id,
      code,
      name: trimmed,
      status: "ACTIVE",
      createdAt: now,
      updatedAt: now,
      createdBy: actor.fullName,
    };

    demoPlatformStore.organizations = [
      created,
      ...demoPlatformStore.organizations,
    ];

    demoPlatformStore.recordAuditEvent({
      actionType: "ORGANIZATION_CREATED",
      actionLabel: "Organization created",
      organization: created,
      actorName: actor.fullName,
      actorEmail: actor.email,
      timestamp: now,
      details: `Registered ${created.name} (${created.code}) as an active customer organization.`,
    });

    return { ...created };
  }

  async updateOrganization(
    id: string,
    payload: UpdateOrganizationPayload,
    actor = {
      fullName: "Amara Okafor",
      email: "amara.okafor@simbatech.com",
    }
  ): Promise<PlatformOrganization> {
    await simulateDemoDelay(450);
    const trimmed = payload.name.trim();

    if (!trimmed) {
      throw new PlatformServiceError(
        "VALIDATION_ERROR",
        PLATFORM_MESSAGES.ORG_NAME_REQUIRED
      );
    }

    if (trimmed.toLowerCase() === "error test") {
      throw new PlatformServiceError(
        "SERVER_ERROR",
        PLATFORM_MESSAGES.ORG_UPDATE_ERROR
      );
    }

    const idx = demoPlatformStore.organizations.findIndex((o) => o.id === id);
    if (idx === -1) {
      throw new PlatformServiceError(
        "NOT_FOUND",
        PLATFORM_MESSAGES.ORG_NOT_FOUND
      );
    }

    const now = new Date().toISOString();
    const updated: PlatformOrganization = {
      ...demoPlatformStore.organizations[idx],
      name: trimmed,
      updatedAt: now,
    };
    demoPlatformStore.organizations[idx] = updated;

    demoPlatformStore.recordAuditEvent({
      actionType: "ORGANIZATION_UPDATED",
      actionLabel: "Organization updated",
      organization: updated,
      actorName: actor.fullName,
      actorEmail: actor.email,
      timestamp: now,
      details: `Updated platform organization record for ${updated.name} (${updated.code}).`,
    });

    return { ...updated };
  }

  async updateOrganizationStatus(
    id: string,
    status: OrganizationStatus,
    actor = {
      fullName: "Amara Okafor",
      email: "amara.okafor@simbatech.com",
    }
  ): Promise<PlatformOrganization> {
    await simulateDemoDelay(450);
    const idx = demoPlatformStore.organizations.findIndex((o) => o.id === id);
    if (idx === -1) {
      throw new PlatformServiceError(
        "NOT_FOUND",
        PLATFORM_MESSAGES.ORG_NOT_FOUND
      );
    }

    const current = demoPlatformStore.organizations[idx];
    if (current.name.toLowerCase() === "status error test") {
      throw new PlatformServiceError(
        "SERVER_ERROR",
        PLATFORM_MESSAGES.ORG_STATUS_ERROR
      );
    }

    const now = new Date().toISOString();
    const updated: PlatformOrganization = {
      ...current,
      status,
      updatedAt: now,
    };
    demoPlatformStore.organizations[idx] = updated;

    const isActivating = status === "ACTIVE";
    demoPlatformStore.recordAuditEvent({
      actionType: isActivating
        ? "ORGANIZATION_ACTIVATED"
        : "ORGANIZATION_DEACTIVATED",
      actionLabel: isActivating
        ? "Organization activated"
        : "Organization deactivated",
      organization: updated,
      actorName: actor.fullName,
      actorEmail: actor.email,
      timestamp: now,
      details: `Changed status for ${updated.name} (${updated.code}) from ${
        isActivating ? "Inactive to Active" : "Active to Inactive"
      }.`,
    });

    return { ...updated };
  }
}

async function platformFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new PlatformServiceError(
      response.status === 404
        ? "NOT_FOUND"
        : response.status === 403
          ? "UNAUTHORIZED"
          : "SERVER_ERROR",
      (data && typeof data.message === "string" && data.message) ||
        PLATFORM_MESSAGES.LOAD_ERROR
    );
  }
  return data as T;
}

class ApiOrganizationService implements OrganizationService {
  getDashboardSummary(): Promise<PlatformDashboardSummary> {
    return platformFetch<PlatformDashboardSummary>("/platform/dashboard");
  }
  listOrganizations(): Promise<PlatformOrganization[]> {
    return platformFetch<PlatformOrganization[]>("/platform/organizations");
  }
  getOrganization(id: string): Promise<PlatformOrganization> {
    return platformFetch<PlatformOrganization>(`/platform/organizations/${id}`);
  }
  createOrganization(
    payload: CreateOrganizationPayload
  ): Promise<PlatformOrganization> {
    return platformFetch<PlatformOrganization>("/platform/organizations", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }
  updateOrganization(
    id: string,
    payload: UpdateOrganizationPayload
  ): Promise<PlatformOrganization> {
    return platformFetch<PlatformOrganization>(`/platform/organizations/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  }
  updateOrganizationStatus(
    id: string,
    status: OrganizationStatus
  ): Promise<PlatformOrganization> {
    return platformFetch<PlatformOrganization>(
      `/platform/organizations/${id}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }
    );
  }
}

export const organizationService: OrganizationService = DEMO_MODE
  ? new DemoOrganizationService()
  : new ApiOrganizationService();
