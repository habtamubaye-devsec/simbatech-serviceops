export type OrganizationStatus = "ACTIVE" | "INACTIVE";

export interface PlatformOrganization {
  id: string;
  code: string;
  name: string;
  status: OrganizationStatus;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface CreateOrganizationPayload {
  name: string;
}

export interface UpdateOrganizationPayload {
  name: string;
}

export interface UpdateOrganizationStatusPayload {
  status: OrganizationStatus;
}

export type PlatformUserStatus = "ACTIVE" | "INACTIVE";

export interface PlatformUser {
  id: string;
  fullName: string;
  email: string;
  role: "Platform Super Administrator";
  status: PlatformUserStatus;
  isCurrentAccount?: boolean;
}

export type AuditActionType =
  | "ORGANIZATION_CREATED"
  | "ORGANIZATION_UPDATED"
  | "ORGANIZATION_DEACTIVATED"
  | "ORGANIZATION_ACTIVATED";

export interface PlatformAuditLog {
  id: string;
  eventId: string;
  actionType: AuditActionType;
  actionLabel: string;
  organizationId: string;
  organizationName: string;
  actorName: string;
  actorEmail: string;
  timestamp: string;
  details: string;
}

export type SecurityEventSeverity = "HIGH" | "MEDIUM" | "LOW";

export interface PlatformSecurityEvent {
  id: string;
  eventId: string;
  title: string;
  description: string;
  severity: SecurityEventSeverity;
  accountEmail: string;
  sourceIp: string;
  outcome: "Succeeded" | "Failed" | "Completed" | "Blocked";
  timestamp: string;
}

export interface PlatformDashboardSummary {
  totalOrganizations: number;
  activeOrganizations: number;
  inactiveOrganizations: number;
  activePercentage: number;
  inactivePercentage: number;
  recentActivity: PlatformAuditLog[];
}

export interface PlatformGlobalSetting {
  id: string;
  label: string;
  description: string;
  type: "toggle" | "select";
  value: boolean | string;
}

export interface PlatformSettingsData {
  items: PlatformGlobalSetting[];
  lastUpdated: string | null;
}

export type DateRangeFilterValue = "7d" | "30d" | "all";
