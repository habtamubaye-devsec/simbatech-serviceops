import type { PlatformSecurityEvent } from "@/types/platform";

export const initialPlatformSecurityEvents: PlatformSecurityEvent[] = [
  {
    id: "sec-0328",
    eventId: "SEC-0328",
    title: "Sign-in failed",
    description: "Authentication was unsuccessful. No session was created.",
    severity: "MEDIUM",
    accountEmail: "amara.okafor@simbatech.com",
    sourceIp: "203.0.113.42",
    outcome: "Failed",
    timestamp: "2025-06-24T10:28:05Z",
  },
  {
    id: "sec-0327",
    eventId: "SEC-0327",
    title: "Password reset requested",
    description:
      "A password recovery link was requested for this platform administrator account.",
    severity: "LOW",
    accountEmail: "daniel.kim@simbatech.com",
    sourceIp: "198.51.100.14",
    outcome: "Completed",
    timestamp: "2025-06-24T09:45:12Z",
  },
  {
    id: "sec-0326",
    eventId: "SEC-0326",
    title: "Sign-in succeeded",
    description:
      "Platform Super Administrator signed in and established an active session.",
    severity: "LOW",
    accountEmail: "daniel.kim@simbatech.com",
    sourceIp: "198.51.100.14",
    outcome: "Succeeded",
    timestamp: "2025-06-24T09:12:48Z",
  },
  {
    id: "sec-0325",
    eventId: "SEC-0325",
    title: "Sign-in succeeded",
    description:
      "Platform Super Administrator signed in and established an active session.",
    severity: "LOW",
    accountEmail: "amara.okafor@simbatech.com",
    sourceIp: "203.0.113.42",
    outcome: "Succeeded",
    timestamp: "2025-06-24T08:55:36Z",
  },
  {
    id: "sec-0319",
    eventId: "SEC-0319",
    title: "Multiple failed sign-in attempts",
    description:
      "Repeated unsuccessful authentication attempts were blocked before a session was created.",
    severity: "HIGH",
    accountEmail: "unknown-attempt@external.example",
    sourceIp: "192.0.2.88",
    outcome: "Blocked",
    timestamp: "2025-06-12T04:19:22Z",
  },
];
