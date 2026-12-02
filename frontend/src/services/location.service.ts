import { DEMO_MODE } from "@/constants/auth";
import { CUSTOMER_MESSAGES } from "@/constants/customer";
import { simulateDemoDelay } from "@/data/demo/auth/login";
import { demoCustomerStore } from "@/data/demo/customers/store";
import type {
  CustomerLocation,
  CustomerLocationPayload,
  LocationType,
} from "@/types/customer";
import { validateEmail, validatePhoneNumber } from "@/utils/validation";
import {
  OrganizationWorkspaceError,
  tenantApiFetch,
} from "./organization-workspace.service";

export interface LocationService {
  getLocations(
    organizationId: string,
    customerId: string
  ): Promise<CustomerLocation[]>;
  getLocation(
    organizationId: string,
    customerId: string,
    locationId: string
  ): Promise<CustomerLocation>;
  createLocation(
    organizationId: string,
    customerId: string,
    payload: CustomerLocationPayload,
    actorName?: string
  ): Promise<CustomerLocation>;
  updateLocation(
    organizationId: string,
    customerId: string,
    locationId: string,
    payload: CustomerLocationPayload,
    actorName?: string
  ): Promise<CustomerLocation>;
}

function validateLocationPayload(
  payload: CustomerLocationPayload
): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  if (!payload.name.trim()) {
    fieldErrors.name = CUSTOMER_MESSAGES.LOCATION_NAME_REQUIRED;
  }
  if (!payload.type) {
    fieldErrors.type = CUSTOMER_MESSAGES.LOCATION_TYPE_REQUIRED;
  }
  if (!payload.streetAddress.trim()) {
    fieldErrors.streetAddress = CUSTOMER_MESSAGES.STREET_REQUIRED;
  }
  if (!payload.city.trim()) {
    fieldErrors.city = CUSTOMER_MESSAGES.CITY_REQUIRED;
  }
  if (!payload.country.trim()) {
    fieldErrors.country = CUSTOMER_MESSAGES.COUNTRY_REQUIRED;
  }
  if (payload.email.trim()) {
    const emailErr = validateEmail(payload.email);
    if (emailErr) fieldErrors.email = emailErr;
  }
  if (payload.phone.trim()) {
    const phoneErr = validatePhoneNumber(payload.phone);
    if (phoneErr) fieldErrors.phone = phoneErr;
  }
  return fieldErrors;
}

class DemoLocationService implements LocationService {
  async getLocations(
    organizationId: string,
    customerId: string
  ): Promise<CustomerLocation[]> {
    await simulateDemoDelay(240);
    const tenant = demoCustomerStore.getTenant(organizationId);
    const customerExists = tenant.customers.some((c) => c.id === customerId);
    if (!customerExists) {
      throw new OrganizationWorkspaceError(
        "NOT_FOUND",
        CUSTOMER_MESSAGES.CUSTOMER_NOT_FOUND
      );
    }
    return tenant.locations
      .filter((l) => l.customerId === customerId)
      .map((l) => ({ ...l }));
  }

  async getLocation(
    organizationId: string,
    customerId: string,
    locationId: string
  ): Promise<CustomerLocation> {
    await simulateDemoDelay(220);
    const tenant = demoCustomerStore.getTenant(organizationId);
    const found = tenant.locations.find(
      (l) => l.id === locationId && l.customerId === customerId
    );
    if (!found) {
      throw new OrganizationWorkspaceError(
        "NOT_FOUND",
        CUSTOMER_MESSAGES.LOCATION_NOT_FOUND
      );
    }
    return { ...found };
  }

  async createLocation(
    organizationId: string,
    customerId: string,
    payload: CustomerLocationPayload,
    actorName = "Alex Morgan"
  ): Promise<CustomerLocation> {
    await simulateDemoDelay(480);
    const fieldErrors = validateLocationPayload(payload);
    if (Object.keys(fieldErrors).length > 0) {
      throw new OrganizationWorkspaceError(
        "VALIDATION_ERROR",
        "The record has not been saved. Complete all required fields below.",
        fieldErrors
      );
    }

    const trimmedName = payload.name.trim();
    if (trimmedName.toLowerCase() === "error test") {
      throw new OrganizationWorkspaceError(
        "SERVER_ERROR",
        CUSTOMER_MESSAGES.CUSTOMER_SAVE_ERROR
      );
    }

    const tenant = demoCustomerStore.getTenant(organizationId);
    const customerExists = tenant.customers.some((c) => c.id === customerId);
    if (!customerExists) {
      throw new OrganizationWorkspaceError(
        "NOT_FOUND",
        CUSTOMER_MESSAGES.CUSTOMER_NOT_FOUND
      );
    }

    const numStr = String(tenant.nextLocationNum).padStart(5, "0");
    tenant.nextLocationNum += 1;
    const now = new Date().toISOString();

    const created: CustomerLocation = {
      id: `loc-${numStr}`,
      organizationId,
      customerId,
      code: `LOC-${numStr}`,
      name: trimmedName,
      type: payload.type as LocationType,
      status: payload.status,
      streetAddress: payload.streetAddress.trim(),
      city: payload.city.trim(),
      regionCounty: payload.regionCounty.trim(),
      postalCode: payload.postalCode.trim(),
      country: payload.country.trim(),
      contactName: payload.contactName.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      accessNotes: payload.accessNotes.trim(),
      createdAt: now,
      updatedAt: now,
      updatedBy: actorName,
    };

    tenant.locations = [created, ...tenant.locations];
    return { ...created };
  }

  async updateLocation(
    organizationId: string,
    customerId: string,
    locationId: string,
    payload: CustomerLocationPayload,
    actorName = "Alex Morgan"
  ): Promise<CustomerLocation> {
    await simulateDemoDelay(480);
    const fieldErrors = validateLocationPayload(payload);
    if (Object.keys(fieldErrors).length > 0) {
      throw new OrganizationWorkspaceError(
        "VALIDATION_ERROR",
        "The record has not been saved. Complete all required fields below.",
        fieldErrors
      );
    }

    const trimmedName = payload.name.trim();
    if (trimmedName.toLowerCase() === "error test") {
      throw new OrganizationWorkspaceError(
        "SERVER_ERROR",
        CUSTOMER_MESSAGES.CUSTOMER_SAVE_ERROR
      );
    }

    const tenant = demoCustomerStore.getTenant(organizationId);
    const idx = tenant.locations.findIndex(
      (l) => l.id === locationId && l.customerId === customerId
    );
    if (idx === -1) {
      throw new OrganizationWorkspaceError(
        "NOT_FOUND",
        CUSTOMER_MESSAGES.LOCATION_NOT_FOUND
      );
    }

    const updated: CustomerLocation = {
      ...tenant.locations[idx],
      name: trimmedName,
      type: payload.type as LocationType,
      status: payload.status,
      streetAddress: payload.streetAddress.trim(),
      city: payload.city.trim(),
      regionCounty: payload.regionCounty.trim(),
      postalCode: payload.postalCode.trim(),
      country: payload.country.trim(),
      contactName: payload.contactName.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      accessNotes: payload.accessNotes.trim(),
      updatedAt: new Date().toISOString(),
      updatedBy: actorName,
    };

    tenant.locations[idx] = updated;
    return { ...updated };
  }
}

class ApiLocationService implements LocationService {
  getLocations(
    organizationId: string,
    customerId: string
  ): Promise<CustomerLocation[]> {
    return tenantApiFetch<CustomerLocation[]>(
      organizationId,
      `/customers/${encodeURIComponent(customerId)}/locations`
    );
  }

  getLocation(
    organizationId: string,
    customerId: string,
    locationId: string
  ): Promise<CustomerLocation> {
    return tenantApiFetch<CustomerLocation>(
      organizationId,
      `/customers/${encodeURIComponent(customerId)}/locations/${encodeURIComponent(
        locationId
      )}`
    );
  }

  createLocation(
    organizationId: string,
    customerId: string,
    payload: CustomerLocationPayload
  ): Promise<CustomerLocation> {
    return tenantApiFetch<CustomerLocation>(
      organizationId,
      `/customers/${encodeURIComponent(customerId)}/locations`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
  }

  updateLocation(
    organizationId: string,
    customerId: string,
    locationId: string,
    payload: CustomerLocationPayload
  ): Promise<CustomerLocation> {
    return tenantApiFetch<CustomerLocation>(
      organizationId,
      `/customers/${encodeURIComponent(customerId)}/locations/${encodeURIComponent(
        locationId
      )}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );
  }
}

export const locationService: LocationService = DEMO_MODE
  ? new DemoLocationService()
  : new ApiLocationService();
