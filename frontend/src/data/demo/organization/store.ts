import { initialDemoCategories } from "./categories";
import { initialDemoOrganizationProfile } from "./organization";
import { initialDemoPriorities } from "./priorities";
import { initialDemoSchedule } from "./schedule";
import { initialDemoOrganizationSettings } from "./settings";
import type {
  OrganizationProfileData,
  OrganizationSettingsData,
  ServiceCategory,
  ServicePriority,
  WorkingScheduleData,
} from "@/types/organization";

export interface TenantWorkspaceBucket {
  profile: OrganizationProfileData;
  settings: OrganizationSettingsData;
  categories: ServiceCategory[];
  priorities: ServicePriority[];
  schedule: WorkingScheduleData;
  nextCategorySeq: number;
}

class DemoOrganizationStore {
  private tenants = new Map<string, TenantWorkspaceBucket>();

  getTenant(organizationId: string): TenantWorkspaceBucket {
    const existing = this.tenants.get(organizationId);
    if (existing) return existing;

    const bucket: TenantWorkspaceBucket = {
      profile: {
        ...initialDemoOrganizationProfile,
        id: organizationId,
      },
      settings: {
        ...initialDemoOrganizationSettings,
        organizationId,
      },
      categories: initialDemoCategories.map((c) => ({
        ...c,
        organizationId,
      })),
      priorities: initialDemoPriorities.map((p) => ({
        ...p,
        organizationId,
      })),
      schedule: {
        ...initialDemoSchedule,
        organizationId,
        days: initialDemoSchedule.days.map((d) => ({ ...d })),
      },
      nextCategorySeq: initialDemoCategories.length + 1,
    };

    this.tenants.set(organizationId, bucket);
    return bucket;
  }
}

export const demoOrganizationStore = new DemoOrganizationStore();
