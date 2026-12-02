import type { OrganizationPermissions } from "@/types/organization";

export function getOrganizationPermissions(
  role?: string | null,
  hasRestrictedAccess?: boolean
): OrganizationPermissions {
  if (!role || hasRestrictedAccess) {
    return {
      canAccessWorkspace: false,
      canEditProfile: false,
      canManageSettings: false,
      canManageCategories: false,
      canManagePriorities: false,
      canManageSchedule: false,
      canViewCustomers: false,
      canCreateCustomers: false,
      canEditCustomers: false,
      canManageCustomerStatus: false,
      canManageLocations: false,
    };
  }

  if (role === "Organization Owner" || role === "Operations Manager") {
    return {
      canAccessWorkspace: true,
      canEditProfile: true,
      canManageSettings: true,
      canManageCategories: true,
      canManagePriorities: true,
      canManageSchedule: true,
      canViewCustomers: true,
      canCreateCustomers: true,
      canEditCustomers: true,
      canManageCustomerStatus: true,
      canManageLocations: true,
    };
  }

  if (role === "Field Technician") {
    return {
      canAccessWorkspace: true,
      canEditProfile: false,
      canManageSettings: false,
      canManageCategories: false,
      canManagePriorities: false,
      canManageSchedule: false,
      canViewCustomers: true,
      canCreateCustomers: false,
      canEditCustomers: false,
      canManageCustomerStatus: false,
      canManageLocations: false,
    };
  }

  return {
    canAccessWorkspace: false,
    canEditProfile: false,
    canManageSettings: false,
    canManageCategories: false,
    canManagePriorities: false,
    canManageSchedule: false,
    canViewCustomers: false,
    canCreateCustomers: false,
    canEditCustomers: false,
    canManageCustomerStatus: false,
    canManageLocations: false,
  };
}
