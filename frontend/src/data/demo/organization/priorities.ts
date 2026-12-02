import type { ServicePriority } from "@/types/organization";
import { DEFAULT_DEMO_ORGANIZATION_ID } from "./organization";

export const initialDemoPriorities: ServicePriority[] = [
  {
    id: "pri-high",
    organizationId: DEFAULT_DEMO_ORGANIZATION_ID,
    level: "high",
    name: "High",
    description: "Urgent service needs",
    indicatorLabel: "Red · High urgency",
  },
  {
    id: "pri-normal",
    organizationId: DEFAULT_DEMO_ORGANIZATION_ID,
    level: "normal",
    name: "Normal",
    description: "Standard service needs",
    indicatorLabel: "Blue · Standard urgency",
  },
  {
    id: "pri-low",
    organizationId: DEFAULT_DEMO_ORGANIZATION_ID,
    level: "low",
    name: "Low",
    description: "Non-urgent service needs",
    indicatorLabel: "Slate · Non-urgent",
  },
];
