export type OrganizationWorkspaceStatus = "ACTIVE" | "INACTIVE";

export interface OrganizationProfileData {
  id: string;
  code: string;
  name: string;
  companyType: string;
  status: OrganizationWorkspaceStatus;
  email: string;
  phone: string;
  website: string;
  address: string;
  cityCountry: string;
  about: string;
}

export interface UpdateOrganizationProfilePayload {
  name: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  cityCountry: string;
  about: string;
}

export type DateFormatOption = "DD MMM YYYY" | "YYYY-MM-DD" | "MM/DD/YYYY";

export interface OrganizationSettingsData {
  organizationId: string;
  displayName: string;
  timeZone: string;
  dateFormat: DateFormatOption;
}

export type CategoryStatus = "ACTIVE" | "INACTIVE";

export interface ServiceCategory {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  status: CategoryStatus;
}

export interface ServiceCategoryPayload {
  name: string;
  description: string;
  status?: CategoryStatus;
}

export type PriorityTone = "high" | "normal" | "low";

export interface ServicePriority {
  id: string;
  organizationId: string;
  level: PriorityTone;
  name: string;
  description: string;
  indicatorLabel: string;
}

export interface UpdatePriorityPayload {
  name: string;
  description: string;
}

export type DayOfWeek =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export interface WorkingScheduleDay {
  day: DayOfWeek;
  isWorking: boolean;
  startTime: string;
  endTime: string;
}

export interface WorkingScheduleData {
  organizationId: string;
  timeZone: string;
  days: WorkingScheduleDay[];
}

export interface OrganizationDashboardData {
  organizationName: string;
  companyType: string;
  profileConfigured: boolean;
  categoriesCount: number;
  prioritiesCount: number;
  workingDaysLabel: string;
  workingHoursLabel: string;
}

export interface OrganizationPermissions {
  canAccessWorkspace: boolean;
  canEditProfile: boolean;
  canManageSettings: boolean;
  canManageCategories: boolean;
  canManagePriorities: boolean;
  canManageSchedule: boolean;
  canViewCustomers: boolean;
  canCreateCustomers: boolean;
  canEditCustomers: boolean;
  canManageCustomerStatus: boolean;
  canManageLocations: boolean;
}
