import { DEMO_MODE } from "@/constants/auth";
import { ORGANIZATION_MESSAGES } from "@/constants/organization";
import { simulateDemoDelay } from "@/data/demo/auth/login";
import { demoOrganizationStore } from "@/data/demo/organization/store";
import type {
  WorkingScheduleData,
  WorkingScheduleDay,
} from "@/types/organization";
import {
  OrganizationWorkspaceError,
  tenantApiFetch,
} from "./organization-workspace.service";

export interface ScheduleService {
  getSchedule(organizationId: string): Promise<WorkingScheduleData>;
  updateSchedule(
    organizationId: string,
    days: WorkingScheduleDay[]
  ): Promise<WorkingScheduleData>;
}

class DemoScheduleService implements ScheduleService {
  async getSchedule(organizationId: string): Promise<WorkingScheduleData> {
    await simulateDemoDelay(240);
    const tenant = demoOrganizationStore.getTenant(organizationId);
    return {
      ...tenant.schedule,
      days: tenant.schedule.days.map((d) => ({ ...d })),
    };
  }

  async updateSchedule(
    organizationId: string,
    days: WorkingScheduleDay[]
  ): Promise<WorkingScheduleData> {
    await simulateDemoDelay(480);
    const fieldErrors: Record<string, string> = {};

    days.forEach((d) => {
      if (d.isWorking && d.endTime <= d.startTime) {
        fieldErrors[d.day] = ORGANIZATION_MESSAGES.SCHEDULE_TIME_ORDER;
      }
    });

    if (Object.keys(fieldErrors).length > 0) {
      throw new OrganizationWorkspaceError(
        "VALIDATION_ERROR",
        ORGANIZATION_MESSAGES.SCHEDULE_VALIDATION_SUMMARY,
        fieldErrors
      );
    }

    const tenant = demoOrganizationStore.getTenant(organizationId);
    tenant.schedule = {
      ...tenant.schedule,
      timeZone: tenant.settings.timeZone,
      days: days.map((d) => ({ ...d })),
    };

    return {
      ...tenant.schedule,
      days: tenant.schedule.days.map((d) => ({ ...d })),
    };
  }
}

class ApiScheduleService implements ScheduleService {
  getSchedule(organizationId: string): Promise<WorkingScheduleData> {
    return tenantApiFetch<WorkingScheduleData>(
      organizationId,
      "/working-schedule"
    );
  }

  updateSchedule(
    organizationId: string,
    days: WorkingScheduleDay[]
  ): Promise<WorkingScheduleData> {
    return tenantApiFetch<WorkingScheduleData>(
      organizationId,
      "/working-schedule",
      {
        method: "PUT",
        body: JSON.stringify({ days }),
      }
    );
  }
}

export const scheduleService: ScheduleService = DEMO_MODE
  ? new DemoScheduleService()
  : new ApiScheduleService();
