import { API_BASE_URL, DEMO_MODE } from "@/constants/auth";
import { simulateDemoDelay } from "@/data/demo/auth/login";
import { demoPlatformStore } from "@/data/demo/platform/store";
import type { PlatformAuditLog } from "@/types/platform";

export interface AuditLogService {
  listAuditLogs(): Promise<PlatformAuditLog[]>;
}

class DemoAuditLogService implements AuditLogService {
  async listAuditLogs(): Promise<PlatformAuditLog[]> {
    await simulateDemoDelay(260);
    return demoPlatformStore.auditLogs.map((item) => ({ ...item }));
  }
}

class ApiAuditLogService implements AuditLogService {
  async listAuditLogs(): Promise<PlatformAuditLog[]> {
    const res = await fetch(`${API_BASE_URL}/platform/audit-logs`, {
      credentials: "include",
    });
    if (!res.ok) throw new Error("Unable to load audit logs.");
    return res.json();
  }
}

export const auditLogService: AuditLogService = DEMO_MODE
  ? new DemoAuditLogService()
  : new ApiAuditLogService();
