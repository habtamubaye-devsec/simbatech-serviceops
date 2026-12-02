import type { UserProfile } from "@/types/auth";

export interface DemoUserRecord extends UserProfile {
  /** Demo-only mock passphrase identifier; never persisted to storage or logs */
  demoAccessKey: string;
}

export const DEMO_DEFAULT_PASSPHRASE = "Fieldwork!2026";

export const initialDemoUsers: DemoUserRecord[] = [
  {
    id: "pusr-001",
    fullName: "Amara Okafor",
    email: "amara.okafor@simbatech.com",
    phoneNumber: "+1 (415) 555-0101",
    role: "Platform Super Administrator",
    organization: "Simbatech Platform",
    verified: true,
    hasRestrictedAccess: false,
    avatarInitials: "AO",
    demoAccessKey: DEMO_DEFAULT_PASSPHRASE,
  },
  {
    id: "pusr-002",
    fullName: "Daniel Kim",
    email: "daniel.kim@simbatech.com",
    phoneNumber: "+1 (415) 555-0102",
    role: "Platform Super Administrator",
    organization: "Simbatech Platform",
    verified: true,
    hasRestrictedAccess: false,
    avatarInitials: "DK",
    demoAccessKey: DEMO_DEFAULT_PASSPHRASE,
  },
  {
    id: "usr-001",
    fullName: "Alex Morgan",
    email: "alex.morgan@simbatech.com",
    phoneNumber: "+1 (415) 555-0128",
    role: "Operations Manager",
    organization: "Simbatech Services",
    verified: true,
    hasRestrictedAccess: false,
    avatarInitials: "AM",
    demoAccessKey: DEMO_DEFAULT_PASSPHRASE,
  },
  {
    id: "usr-002",
    fullName: "Abebe Kebede",
    email: "abebe@simbatech.com",
    phoneNumber: "+251 91 122 3344",
    role: "Organization Owner",
    organization: "Simbatech Services",
    verified: true,
    hasRestrictedAccess: false,
    avatarInitials: "AK",
    demoAccessKey: DEMO_DEFAULT_PASSPHRASE,
  },
  {
    id: "usr-003",
    fullName: "Sara Mekonnen",
    email: "sara@simbatech.com",
    phoneNumber: "+251 91 555 7788",
    role: "Field Technician",
    organization: "Simbatech Services",
    verified: false,
    hasRestrictedAccess: false,
    avatarInitials: "SM",
    demoAccessKey: DEMO_DEFAULT_PASSPHRASE,
  },
  {
    id: "usr-004",
    fullName: "Dawit Tadesse",
    email: "dawit@simbatech.com",
    phoneNumber: "+251 91 888 9900",
    role: "External Contractor",
    organization: "Simbatech Services",
    verified: true,
    hasRestrictedAccess: true,
    avatarInitials: "DT",
    demoAccessKey: DEMO_DEFAULT_PASSPHRASE,
  },
];

export function stripDemoSecrets(record: DemoUserRecord): UserProfile {
  const { demoAccessKey: _omitted, ...profile } = record;
  void _omitted;
  return { ...profile };
}
