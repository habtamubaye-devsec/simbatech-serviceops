import { API_BASE_URL, DEMO_MODE } from "@/constants/auth";
import { simulateDemoDelay } from "@/data/demo/auth/login";
import { demoPlatformStore } from "@/data/demo/platform/store";
import type { PlatformSettingsData } from "@/types/platform";

export interface PlatformSettingsService {
  getSettings(): Promise<PlatformSettingsData>;
  saveSettings(data: PlatformSettingsData): Promise<PlatformSettingsData>;
}

class DemoPlatformSettingsService implements PlatformSettingsService {
  async getSettings(): Promise<PlatformSettingsData> {
    await simulateDemoDelay(220);
    return {
      ...demoPlatformStore.settings,
      items: [...demoPlatformStore.settings.items],
    };
  }

  async saveSettings(data: PlatformSettingsData): Promise<PlatformSettingsData> {
    await simulateDemoDelay(400);
    demoPlatformStore.settings = {
      ...data,
      lastUpdated: new Date().toISOString(),
    };
    return { ...demoPlatformStore.settings };
  }
}

class ApiPlatformSettingsService implements PlatformSettingsService {
  async getSettings(): Promise<PlatformSettingsData> {
    const res = await fetch(`${API_BASE_URL}/platform/settings`, {
      credentials: "include",
    });
    if (!res.ok) throw new Error("Unable to load platform settings.");
    return res.json();
  }

  async saveSettings(data: PlatformSettingsData): Promise<PlatformSettingsData> {
    const res = await fetch(`${API_BASE_URL}/platform/settings`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Unable to save platform settings.");
    return res.json();
  }
}

export const platformSettingsService: PlatformSettingsService = DEMO_MODE
  ? new DemoPlatformSettingsService()
  : new ApiPlatformSettingsService();
