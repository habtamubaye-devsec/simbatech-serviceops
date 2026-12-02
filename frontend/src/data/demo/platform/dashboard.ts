import type {
  PlatformAuditLog,
  PlatformDashboardSummary,
  PlatformOrganization,
} from "@/types/platform";

export function buildDashboardSummary(
  organizations: PlatformOrganization[],
  auditLogs: PlatformAuditLog[]
): PlatformDashboardSummary {
  const total = organizations.length;
  const active = organizations.filter((o) => o.status === "ACTIVE").length;
  const inactive = total - active;

  const activePct = total > 0 ? Number(((active / total) * 100).toFixed(1)) : 0;
  const inactivePct =
    total > 0 ? Number(((inactive / total) * 100).toFixed(1)) : 0;

  return {
    totalOrganizations: total,
    activeOrganizations: active,
    inactiveOrganizations: inactive,
    activePercentage: activePct,
    inactivePercentage: inactivePct,
    recentActivity: auditLogs.slice(0, 4),
  };
}
