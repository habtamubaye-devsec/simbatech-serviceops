import type { OrganizationProfileData } from "@/types/organization";

export const DEFAULT_DEMO_ORGANIZATION_ID = "org-0015";

export const initialDemoOrganizationProfile: OrganizationProfileData = {
  id: DEFAULT_DEMO_ORGANIZATION_ID,
  code: "ORG-0015",
  name: "Simbatech Services",
  companyType: "Service company",
  status: "ACTIVE",
  email: "hello@example.com",
  phone: "+1 202 555 0148",
  website: "www.example.com",
  address: "120 Service Avenue",
  cityCountry: "Austin, United States",
  about:
    "A service company supporting customers with reliable installation, repair, and maintenance services.",
};
