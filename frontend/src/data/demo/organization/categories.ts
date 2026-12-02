import type { ServiceCategory } from "@/types/organization";
import { DEFAULT_DEMO_ORGANIZATION_ID } from "./organization";

export const initialDemoCategories: ServiceCategory[] = [
  {
    id: "cat-001",
    organizationId: DEFAULT_DEMO_ORGANIZATION_ID,
    name: "Installation",
    description: "Equipment and system installation",
    status: "ACTIVE",
  },
  {
    id: "cat-002",
    organizationId: DEFAULT_DEMO_ORGANIZATION_ID,
    name: "Repair",
    description: "Corrective service and repairs",
    status: "ACTIVE",
  },
  {
    id: "cat-003",
    organizationId: DEFAULT_DEMO_ORGANIZATION_ID,
    name: "Inspection",
    description: "Routine checks and assessments",
    status: "ACTIVE",
  },
  {
    id: "cat-004",
    organizationId: DEFAULT_DEMO_ORGANIZATION_ID,
    name: "Maintenance",
    description: "General upkeep and servicing",
    status: "ACTIVE",
  },
];
