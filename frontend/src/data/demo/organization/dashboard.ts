import type {
  OrganizationDashboardData,
  OrganizationProfileData,
  ServiceCategory,
  ServicePriority,
  WorkingScheduleData,
} from "@/types/organization";

const SHORT_DAY: Record<string, string> = {
  Monday: "Mon",
  Tuesday: "Tue",
  Wednesday: "Wed",
  Thursday: "Thu",
  Friday: "Fri",
  Saturday: "Sat",
  Sunday: "Sun",
};

export function summarizeSchedule(schedule: WorkingScheduleData): {
  daysLabel: string;
  hoursLabel: string;
} {
  const activeDays = schedule.days.filter((d) => d.isWorking);
  if (activeDays.length === 0) {
    return { daysLabel: "Closed", hoursLabel: "No working days set" };
  }

  const first = activeDays[0];
  const last = activeDays[activeDays.length - 1];
  const isContiguous =
    schedule.days.findIndex((d) => d.day === last.day) -
      schedule.days.findIndex((d) => d.day === first.day) +
      1 ===
    activeDays.length;

  const daysLabel =
    activeDays.length === 1
      ? SHORT_DAY[first.day]
      : isContiguous
        ? `${SHORT_DAY[first.day]}–${SHORT_DAY[last.day]}`
        : activeDays.map((d) => SHORT_DAY[d.day]).join(", ");

  const sameHours = activeDays.every(
    (d) => d.startTime === first.startTime && d.endTime === first.endTime
  );
  const hoursLabel = sameHours
    ? `${first.startTime}–${first.endTime}`
    : "Custom daily hours";

  return { daysLabel, hoursLabel };
}

export function buildOrganizationDashboard(
  profile: OrganizationProfileData,
  categories: ServiceCategory[],
  priorities: ServicePriority[],
  schedule: WorkingScheduleData
): OrganizationDashboardData {
  const { daysLabel, hoursLabel } = summarizeSchedule(schedule);
  const activeCategories = categories.filter((c) => c.status === "ACTIVE");

  return {
    organizationName: profile.name,
    companyType: profile.companyType,
    profileConfigured: Boolean(profile.name && profile.email && profile.phone),
    categoriesCount: activeCategories.length,
    prioritiesCount: priorities.length,
    workingDaysLabel: daysLabel,
    workingHoursLabel: hoursLabel,
  };
}
