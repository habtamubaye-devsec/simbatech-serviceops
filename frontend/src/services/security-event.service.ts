import { API_BASE_URL, DEMO_MODE } from "@/constants/auth";
import { simulateDemoDelay } from "@/data/demo/auth/login";
import { demoPlatformStore } from "@/data/demo/platform/store";
import type { PlatformSecurityEvent } from "@/types/platform";

export interface SecurityEventService {
  listSecurityEvents(): Promise<PlatformSecurityEvent[]>;
}

class DemoSecurityEventService implements SecurityEventService {
  async listSecurityEvents(): Promise<PlatformSecurityEvent[]> {
    await simulateDemoDelay(260);
    return demoPlatformStore.securityEvents.map((item) => ({ ...item }));
  }
}

class ApiSecurityEventService implements SecurityEventService {
  async listSecurityEvents(): Promise<PlatformSecurityEvent[]> {
    const res = await fetch(`${API_BASE_URL}/platform/security-events`, {
      credentials: "include",
    });
    if (!res.ok) throw new Error("Unable to load security events.");
    return res.json();
  }
}

export const securityEventService: SecurityEventService = DEMO_MODE
  ? new DemoSecurityEventService()
  : new ApiSecurityEventService();
