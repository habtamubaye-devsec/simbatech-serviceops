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
    };
  }

  if (role === "Organization Owner") {
    return {
      canAccessWorkspace: true,
      canEditProfile: true,
      canManageSettings: true,
      canManageCategories: true,
      canManagePriorities: true,
      canManageSchedule: true,
    };
  }

  if (role === "Operations Manager") {
    return {
      canAccessWorkspace: true,
      canEditProfile: true,
      canManageSettings: true,
      canManageCategories: true,
      canManagePriorities: true,
      canManageSchedule: true,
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
    };
  }

  return {
    canAccessWorkspace: false,
    canEditProfile: false,
    canManageSettings: false,
    canManageCategories: false,
    canManagePriorities: false,
    canManageSchedule: false,
  };
}
