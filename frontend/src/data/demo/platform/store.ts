import { initialPlatformAuditLogs } from "./auditLogs";
import { initialPlatformOrganizations } from "./organizations";
import { initialPlatformSecurityEvents } from "./securityEvents";
import { initialPlatformSettings } from "./settings";
import { initialPlatformUsers } from "./users";
import type {
  AuditActionType,
  PlatformAuditLog,
  PlatformOrganization,
  PlatformSecurityEvent,
  PlatformSettingsData,
  PlatformUser,
} from "@/types/platform";

class DemoPlatformStore {
  organizations: PlatformOrganization[] = initialPlatformOrganizations.map(
    (o) => ({ ...o })
  );
  users: PlatformUser[] = initialPlatformUsers.map((u) => ({ ...u }));
  auditLogs: PlatformAuditLog[] = initialPlatformAuditLogs.map((a) => ({
    ...a,
  }));
  securityEvents: PlatformSecurityEvent[] = initialPlatformSecurityEvents.map(
    (s) => ({ ...s })
  );
  settings: PlatformSettingsData = {
    ...initialPlatformSettings,
    items: [...initialPlatformSettings.items],
  };

  private nextOrgNum = 25;
  private nextEventNum = 1049;

  nextOrgIdentifiers(): { id: string; code: string } {
    const numStr = String(this.nextOrgNum).padStart(4, "0");
    this.nextOrgNum += 1;
    return {
      id: `org-${numStr}`,
      code: `ORG-${numStr}`,
    };
  }

  recordAuditEvent(params: {
    actionType: AuditActionType;
    actionLabel: string;
    organization: PlatformOrganization;
    actorName: string;
    actorEmail: string;
    details: string;
    timestamp: string;
  }): PlatformAuditLog {
    const num = this.nextEventNum;
    this.nextEventNum += 1;
    const entry: PlatformAuditLog = {
      id: `evt-${num}`,
      eventId: `EVT-${num}`,
      actionType: params.actionType,
      actionLabel: params.actionLabel,
      organizationId: params.organization.id,
      organizationName: params.organization.name,
      actorName: params.actorName,
      actorEmail: params.actorEmail,
      timestamp: params.timestamp,
      details: params.details,
    };
    this.auditLogs = [entry, ...this.auditLogs];
    return entry;
  }
}

export const demoPlatformStore = new DemoPlatformStore();
