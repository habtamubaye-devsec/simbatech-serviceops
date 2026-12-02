import type { PlatformUser } from "@/types/platform";

export const initialPlatformUsers: PlatformUser[] = [
  {
    id: "pusr-001",
    fullName: "Amara Okafor",
    email: "amara.okafor@simbatech.com",
    role: "Platform Super Administrator",
    status: "ACTIVE",
    isCurrentAccount: true,
  },
  {
    id: "pusr-002",
    fullName: "Daniel Kim",
    email: "daniel.kim@simbatech.com",
    role: "Platform Super Administrator",
    status: "ACTIVE",
    isCurrentAccount: false,
  },
];
