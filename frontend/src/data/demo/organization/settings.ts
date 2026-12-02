import type { OrganizationSettingsData } from "@/types/organization";
import { DEFAULT_DEMO_ORGANIZATION_ID } from "./organization";

export const initialDemoOrganizationSettings: OrganizationSettingsData = {
  organizationId: DEFAULT_DEMO_ORGANIZATION_ID,
  displayName: "Simbatech Services",
  timeZone: "America/Chicago",
  dateFormat: "DD MMM YYYY",
};
