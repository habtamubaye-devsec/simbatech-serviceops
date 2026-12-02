export const ORGANIZATION_ROUTES = {
  DASHBOARD: "/organization",
  PROFILE: "/organization/profile",
  SETTINGS: "/organization/settings",
  CATEGORIES: "/organization/service-categories",
  PRIORITIES: "/organization/priority-settings",
  SCHEDULE: "/organization/working-schedule",
} as const;

export const ORGANIZATION_NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", href: ORGANIZATION_ROUTES.DASHBOARD },
  { key: "customers", label: "Customers", href: "/customers" },
  {
    key: "profile",
    label: "Organization profile",
    href: ORGANIZATION_ROUTES.PROFILE,
  },
  {
    key: "settings",
    label: "Organization settings",
    href: ORGANIZATION_ROUTES.SETTINGS,
  },
  {
    key: "categories",
    label: "Service categories",
    href: ORGANIZATION_ROUTES.CATEGORIES,
  },
  {
    key: "priorities",
    label: "Priority settings",
    href: ORGANIZATION_ROUTES.PRIORITIES,
  },
  {
    key: "schedule",
    label: "Working schedule",
    href: ORGANIZATION_ROUTES.SCHEDULE,
  },
] as const;

export const ORGANIZATION_ALLOWED_ROLES = [
  "Organization Owner",
  "Operations Manager",
  "Field Technician",
] as const;

export const TIME_ZONE_OPTIONS = [
  { value: "America/Chicago", label: "America/Chicago" },
  { value: "America/New_York", label: "America/New_York" },
  { value: "Africa/Addis_Ababa", label: "Africa/Addis_Ababa" },
  { value: "Europe/London", label: "Europe/London" },
  { value: "UTC", label: "UTC" },
];

export const DATE_FORMAT_OPTIONS = [
  { value: "DD MMM YYYY", label: "DD MMM YYYY" },
  { value: "YYYY-MM-DD", label: "YYYY-MM-DD" },
  { value: "MM/DD/YYYY", label: "MM/DD/YYYY" },
];

export const SCHEDULE_TIME_OPTIONS = Array.from({ length: 48 }, (_, idx) => {
  const hour = String(Math.floor(idx / 2)).padStart(2, "0");
  const min = idx % 2 === 0 ? "00" : "30";
  const value = `${hour}:${min}`;
  return { value, label: value };
});

export const ORGANIZATION_MESSAGES = {
  PROFILE_SAVED: "Your organization profile is up to date.",
  SETTINGS_SAVED: "Your organization settings are up to date.",
  CATEGORY_CREATED: "Service category created successfully.",
  CATEGORY_UPDATED: "Service category updated successfully.",
  CATEGORY_DUPLICATE: "A category with this name already exists.",
  CATEGORY_NAME_REQUIRED: "Enter a category name.",
  PRIORITY_UPDATED: "Priority settings updated successfully.",
  PRIORITY_DUPLICATE: "A priority level with this name already exists.",
  PRIORITY_NAME_REQUIRED: "Enter a priority name.",
  SCHEDULE_SAVED: "Working schedule updated successfully.",
  SCHEDULE_TIME_ORDER: "Must be after start time.",
  SCHEDULE_VALIDATION_SUMMARY:
    "Choose an end time later than the start time.",
  SAVE_ERROR: "Your changes are still here. Please try saving again.",
  LOAD_ERROR: "Check your connection and try again.",
} as const;
