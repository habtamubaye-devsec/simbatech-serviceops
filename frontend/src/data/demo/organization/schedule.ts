import type { WorkingScheduleData } from "@/types/organization";
import { DEFAULT_DEMO_ORGANIZATION_ID } from "./organization";

export const initialDemoSchedule: WorkingScheduleData = {
  organizationId: DEFAULT_DEMO_ORGANIZATION_ID,
  timeZone: "America/Chicago",
  days: [
    { day: "Monday", isWorking: true, startTime: "09:00", endTime: "17:00" },
    { day: "Tuesday", isWorking: true, startTime: "09:00", endTime: "17:00" },
    { day: "Wednesday", isWorking: true, startTime: "09:00", endTime: "17:00" },
    { day: "Thursday", isWorking: true, startTime: "09:00", endTime: "17:00" },
    { day: "Friday", isWorking: true, startTime: "09:00", endTime: "17:00" },
    { day: "Saturday", isWorking: false, startTime: "09:00", endTime: "17:00" },
    { day: "Sunday", isWorking: false, startTime: "09:00", endTime: "17:00" },
  ],
};
