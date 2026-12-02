import { API_BASE_URL, DEMO_MODE } from "@/constants/auth";
import { simulateDemoDelay } from "@/data/demo/auth/login";
import { demoPlatformStore } from "@/data/demo/platform/store";
import type { PlatformUser } from "@/types/platform";

export interface PlatformUserService {
  listUsers(currentUserEmail?: string): Promise<PlatformUser[]>;
}

class DemoPlatformUserService implements PlatformUserService {
  async listUsers(currentUserEmail?: string): Promise<PlatformUser[]> {
    await simulateDemoDelay(240);
    const normalized = currentUserEmail?.trim().toLowerCase();
    return demoPlatformStore.users.map((u) => ({
      ...u,
      isCurrentAccount: normalized
        ? u.email.toLowerCase() === normalized
        : u.isCurrentAccount,
    }));
  }
}

class ApiPlatformUserService implements PlatformUserService {
  async listUsers(): Promise<PlatformUser[]> {
    const res = await fetch(`${API_BASE_URL}/platform/users`, {
      credentials: "include",
    });
    if (!res.ok) throw new Error("Unable to load platform users.");
    return res.json();
  }
}

export const platformUserService: PlatformUserService = DEMO_MODE
  ? new DemoPlatformUserService()
  : new ApiPlatformUserService();
