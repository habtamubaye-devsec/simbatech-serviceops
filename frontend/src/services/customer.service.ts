import { DEMO_MODE } from "@/constants/auth";
import { CUSTOMER_MESSAGES } from "@/constants/customer";
import { simulateDemoDelay } from "@/data/demo/auth/login";
import { demoCustomerStore } from "@/data/demo/customers/store";
import type {
  CustomerPayload,
  CustomerRecord,
  CustomerStatus,
} from "@/types/customer";
import { validateEmail, validatePhoneNumber } from "@/utils/validation";
import {
  OrganizationWorkspaceError,
  tenantApiFetch,
} from "./organization-workspace.service";

export interface CustomerService {
  getCustomers(organizationId: string): Promise<CustomerRecord[]>;
  getCustomer(
    organizationId: string,
    customerId: string
  ): Promise<CustomerRecord>;
  createCustomer(
    organizationId: string,
    payload: CustomerPayload,
    actorName?: string
  ): Promise<CustomerRecord>;
  updateCustomer(
    organizationId: string,
    customerId: string,
    payload: CustomerPayload,
    actorName?: string
  ): Promise<CustomerRecord>;
  updateCustomerStatus(
    organizationId: string,
    customerId: string,
    status: CustomerStatus,
    actorName?: string
  ): Promise<CustomerRecord>;
}

function validateCustomerPayload(
  payload: CustomerPayload
): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  if (!payload.name.trim()) {
    fieldErrors.name = CUSTOMER_MESSAGES.CUSTOMER_NAME_REQUIRED;
  }
  if (!payload.contactName.trim()) {
    fieldErrors.contactName = CUSTOMER_MESSAGES.CONTACT_NAME_REQUIRED;
  }
  const emailErr = validateEmail(payload.email);
  if (emailErr) {
    fieldErrors.email = emailErr;
  }
  if (payload.phone.trim()) {
    const phoneErr = validatePhoneNumber(payload.phone);
    if (phoneErr) fieldErrors.phone = phoneErr;
  }
  return fieldErrors;
}

class DemoCustomerService implements CustomerService {
  async getCustomers(organizationId: string): Promise<CustomerRecord[]> {
    await simulateDemoDelay(260);
    const tenant = demoCustomerStore.getTenant(organizationId);
    return demoCustomerStore.withLocationCounts(
      organizationId,
      tenant.customers
    );
  }

  async getCustomer(
    organizationId: string,
    customerId: string
  ): Promise<CustomerRecord> {
    await simulateDemoDelay(220);
    const tenant = demoCustomerStore.getTenant(organizationId);
    const found = tenant.customers.find((c) => c.id === customerId);
    if (!found) {
      throw new OrganizationWorkspaceError(
        "NOT_FOUND",
        CUSTOMER_MESSAGES.CUSTOMER_NOT_FOUND
      );
    }
    return demoCustomerStore.withLocationCounts(organizationId, [found])[0];
  }

  async createCustomer(
    organizationId: string,
    payload: CustomerPayload,
    actorName = "Alex Morgan"
  ): Promise<CustomerRecord> {
    await simulateDemoDelay(480);
    const fieldErrors = validateCustomerPayload(payload);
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
    const duplicate = tenant.customers.some(
      (c) => c.name.toLowerCase() === trimmedName.toLowerCase()
    );
    if (duplicate) {
      throw new OrganizationWorkspaceError(
        "VALIDATION_ERROR",
        CUSTOMER_MESSAGES.CUSTOMER_DUPLICATE,
        { name: CUSTOMER_MESSAGES.CUSTOMER_DUPLICATE }
      );
    }

    const numStr = String(tenant.nextCustomerNum).padStart(5, "0");
    tenant.nextCustomerNum += 1;
    const now = new Date().toISOString();

    const created: Omit<CustomerRecord, "locationsCount"> = {
      id: `cus-${numStr}`,
      organizationId,
      code: `CUS-${numStr}`,
      name: trimmedName,
      status: payload.status,
      contactName: payload.contactName.trim(),
      contactRole: payload.contactRole.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      streetAddress: payload.streetAddress.trim(),
      cityPostal: payload.cityPostal.trim(),
      country: payload.country.trim(),
      createdAt: now,
      updatedAt: now,
      updatedBy: actorName,
    };

    tenant.customers = [created, ...tenant.customers];
    return demoCustomerStore.withLocationCounts(organizationId, [created])[0];
  }

  async updateCustomer(
    organizationId: string,
    customerId: string,
    payload: CustomerPayload,
    actorName = "Alex Morgan"
  ): Promise<CustomerRecord> {
    await simulateDemoDelay(480);
    const fieldErrors = validateCustomerPayload(payload);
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
    const idx = tenant.customers.findIndex((c) => c.id === customerId);
    if (idx === -1) {
      throw new OrganizationWorkspaceError(
        "NOT_FOUND",
        CUSTOMER_MESSAGES.CUSTOMER_NOT_FOUND
      );
    }

    const duplicate = tenant.customers.some(
      (c) =>
        c.id !== customerId && c.name.toLowerCase() === trimmedName.toLowerCase()
    );
    if (duplicate) {
      throw new OrganizationWorkspaceError(
        "VALIDATION_ERROR",
        CUSTOMER_MESSAGES.CUSTOMER_DUPLICATE,
        { name: CUSTOMER_MESSAGES.CUSTOMER_DUPLICATE }
      );
    }

    const updated: Omit<CustomerRecord, "locationsCount"> = {
      ...tenant.customers[idx],
      name: trimmedName,
      status: payload.status,
      contactName: payload.contactName.trim(),
      contactRole: payload.contactRole.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      streetAddress: payload.streetAddress.trim(),
      cityPostal: payload.cityPostal.trim(),
      country: payload.country.trim(),
      updatedAt: new Date().toISOString(),
      updatedBy: actorName,
    };
    tenant.customers[idx] = updated;

    return demoCustomerStore.withLocationCounts(organizationId, [updated])[0];
  }

  async updateCustomerStatus(
    organizationId: string,
    customerId: string,
    status: CustomerStatus,
    actorName = "Alex Morgan"
  ): Promise<CustomerRecord> {
    await simulateDemoDelay(400);
    const tenant = demoCustomerStore.getTenant(organizationId);
    const idx = tenant.customers.findIndex((c) => c.id === customerId);
    if (idx === -1) {
      throw new OrganizationWorkspaceError(
        "NOT_FOUND",
        CUSTOMER_MESSAGES.CUSTOMER_NOT_FOUND
      );
    }

    const updated = {
      ...tenant.customers[idx],
      status,
      updatedAt: new Date().toISOString(),
      updatedBy: actorName,
    };
    tenant.customers[idx] = updated;
    return demoCustomerStore.withLocationCounts(organizationId, [updated])[0];
  }
}

class ApiCustomerService implements CustomerService {
  getCustomers(organizationId: string): Promise<CustomerRecord[]> {
    return tenantApiFetch<CustomerRecord[]>(organizationId, "/customers");
  }

  getCustomer(
    organizationId: string,
    customerId: string
  ): Promise<CustomerRecord> {
    return tenantApiFetch<CustomerRecord>(
      organizationId,
      `/customers/${encodeURIComponent(customerId)}`
    );
  }

  createCustomer(
    organizationId: string,
    payload: CustomerPayload
  ): Promise<CustomerRecord> {
    return tenantApiFetch<CustomerRecord>(organizationId, "/customers", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  updateCustomer(
    organizationId: string,
    customerId: string,
    payload: CustomerPayload
  ): Promise<CustomerRecord> {
    return tenantApiFetch<CustomerRecord>(
      organizationId,
      `/customers/${encodeURIComponent(customerId)}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );
  }

  updateCustomerStatus(
    organizationId: string,
    customerId: string,
    status: CustomerStatus
  ): Promise<CustomerRecord> {
    return tenantApiFetch<CustomerRecord>(
      organizationId,
      `/customers/${encodeURIComponent(customerId)}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }
    );
  }
}

export const customerService: CustomerService = DEMO_MODE
  ? new DemoCustomerService()
  : new ApiCustomerService();
