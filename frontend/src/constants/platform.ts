export const PLATFORM_ROUTES = {
  DASHBOARD: "/platform",
  ORGANIZATIONS: "/platform/organizations",
  CREATE_ORGANIZATION: "/platform/organizations/new",
  ORGANIZATION_DETAILS: (id: string) => `/platform/organizations/${id}`,
  EDIT_ORGANIZATION: (id: string) => `/platform/organizations/${id}/edit`,
  ORGANIZATION_STATUS: (id: string) => `/platform/organizations/${id}/status`,
  USERS: "/platform/users",
  SETTINGS: "/platform/settings",
  AUDIT_LOGS: "/platform/audit-logs",
  SECURITY_EVENTS: "/platform/security-events",
} as const;

export const PLATFORM_SUPER_ADMIN_ROLE = "Platform Super Administrator";

export const ORGANIZATIONS_PAGE_SIZE = 8;

export const PLATFORM_NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", href: PLATFORM_ROUTES.DASHBOARD },
  {
    key: "organizations",
    label: "Organizations",
    href: PLATFORM_ROUTES.ORGANIZATIONS,
  },
  { key: "users", label: "Platform Users", href: PLATFORM_ROUTES.USERS },
  { key: "settings", label: "Settings", href: PLATFORM_ROUTES.SETTINGS },
  { key: "audit-logs", label: "Audit Logs", href: PLATFORM_ROUTES.AUDIT_LOGS },
  {
    key: "security-events",
    label: "Security Events",
    href: PLATFORM_ROUTES.SECURITY_EVENTS,
  },
] as const;

export const PLATFORM_MESSAGES = {
  ORG_NAME_REQUIRED: "Enter an organization name.",
  ORG_NAME_MIN: "Organization name must be at least 2 characters.",
  ORG_CREATED: "Organization created successfully.",
  ORG_CREATE_ERROR:
    "Organization could not be created. Your entries are preserved.",
  ORG_UPDATED: "Changes saved successfully.",
  ORG_UPDATE_ERROR:
    "Changes could not be saved. Your edits are preserved.",
  ORG_DEACTIVATED: "Organization deactivated",
  ORG_ACTIVATED: "Organization activated",
  ORG_STATUS_ERROR: "Status could not be updated",
  ORG_NOT_FOUND: "We couldn't find that organization.",
  LOAD_ERROR: "Unable to load platform records right now. Please try again.",
  SETTINGS_SAVED: "Platform settings saved successfully.",
} as const;
