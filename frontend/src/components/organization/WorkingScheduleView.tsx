"use client";

import React, { useState } from "react";
import {
  ORGANIZATION_MESSAGES,
  SCHEDULE_TIME_OPTIONS,
} from "@/constants/organization";
import { useOrganizationContext } from "@/hooks/useOrganizationContext";
import { useWorkingSchedule } from "@/hooks/useWorkingSchedule";
import { OrganizationWorkspaceError } from "@/services/organization-workspace.service";
import type {
  DayOfWeek,
  WorkingScheduleData,
  WorkingScheduleDay,
} from "@/types/organization";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { ToggleSwitch } from "@/components/ui/ToggleSwitch";
import { useToast } from "@/components/ui/Toast";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/common/Skeleton";
import { PageHeader } from "@/components/platform/PageHeader";
import styles from "./WorkingScheduleView.module.css";

function ScheduleEditor({
  initial,
  canEdit,
  onSaved,
}: {
  initial: WorkingScheduleData;
  canEdit: boolean;
  onSaved: (updated: WorkingScheduleData) => void;
}) {
  const { updateSchedule } = useWorkingSchedule(initial.organizationId);
  const { showToast } = useToast();

  const [days, setDays] = useState<WorkingScheduleDay[]>(() =>
    initial.days.map((d) => ({ ...d }))
  );
  const [dayErrors, setDayErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<{
    variant: "success" | "error";
    title?: string;
    message: string;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const isDirty =
    JSON.stringify(days) !== JSON.stringify(initial.days);

  const updateDay = (
    dayName: DayOfWeek,
    patch: Partial<WorkingScheduleDay>
  ) => {
    setDays((prev) =>
      prev.map((item) =>
        item.day === dayName ? { ...item, ...patch } : item
      )
    );
    if (dayErrors[dayName]) {
      setDayErrors((prev) => {
        const next = { ...prev };
        delete next[dayName];
        return next;
      });
    }
    if (banner) setBanner(null);
  };

  const handleReset = () => {
    setDays(initial.days.map((d) => ({ ...d })));
    setDayErrors({});
    setBanner(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    setBanner(null);

    const nextErrors: Record<string, string> = {};
    days.forEach((d) => {
      if (d.isWorking && d.endTime <= d.startTime) {
        nextErrors[d.day] = ORGANIZATION_MESSAGES.SCHEDULE_TIME_ORDER;
      }
    });

    if (Object.keys(nextErrors).length > 0) {
      setDayErrors(nextErrors);
      setBanner({
        variant: "error",
        title: "Check your working hours",
        message: ORGANIZATION_MESSAGES.SCHEDULE_VALIDATION_SUMMARY,
      });
      return;
    }

    setDayErrors({});
    setIsSaving(true);
    try {
      const saved = await updateSchedule(days);
      onSaved(saved);
      setBanner({
        variant: "success",
        title: "Changes saved",
        message: ORGANIZATION_MESSAGES.SCHEDULE_SAVED,
      });
      showToast(ORGANIZATION_MESSAGES.SCHEDULE_SAVED, "success");
    } catch (err) {
      if (err instanceof OrganizationWorkspaceError && err.fieldErrors) {
        setDayErrors(err.fieldErrors);
      }
      setBanner({
        variant: "error",
        title: "Unable to save changes",
        message:
          err instanceof OrganizationWorkspaceError
            ? err.message
            : ORGANIZATION_MESSAGES.SAVE_ERROR,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card padding="lg">
      <form onSubmit={handleSubmit} noValidate>
        <div style={{ marginBottom: "18px" }}>
          <h2
            style={{
              margin: 0,
              fontSize: "16px",
              fontWeight: 700,
              color: "var(--color-text-heading)",
            }}
          >
            Weekly working hours
          </h2>
          <p
            style={{
              margin: "4px 0 0",
              fontSize: "var(--text-label-size)",
              color: "var(--color-text-secondary)",
            }}
          >
            Choose working days and set one opening and closing time per day.
          </p>
          <div
            style={{
              marginTop: "12px",
              fontSize: "var(--text-caption-size)",
              color: "var(--color-text-muted)",
            }}
          >
            Time zone{" "}
            <strong style={{ color: "var(--color-text-heading)" }}>
              {initial.timeZone} · Organization default
            </strong>
          </div>
        </div>

        {banner && (
          <div style={{ marginBottom: "16px" }}>
            <Alert variant={banner.variant} title={banner.title}>
              {banner.message}
            </Alert>
          </div>
        )}

        <div className={styles.headerRow}>
          <span>WORKING DAY</span>
          <span>START TIME</span>
          <span>END TIME</span>
        </div>

        <div>
          {days.map((d) => {
            const err = dayErrors[d.day];
            return (
              <div key={d.day} className={styles.dayRow}>
                <div className={styles.dayLabelWrap}>
                  <ToggleSwitch
                    checked={d.isWorking}
                    disabled={!canEdit || isSaving}
                    label={`${d.day} working day`}
                    onChange={(checked) =>
                      updateDay(d.day, { isWorking: checked })
                    }
                  />
                  <span className={styles.dayName}>{d.day}</span>
                </div>

                {d.isWorking ? (
                  <div className={styles.timesGrid}>
                    <div>
                      <span className={styles.timeFieldLabel}>Start time</span>
                      <Select
                        aria-label={`${d.day} start time`}
                        value={d.startTime}
                        disabled={!canEdit || isSaving}
                        options={SCHEDULE_TIME_OPTIONS}
                        onChange={(e) =>
                          updateDay(d.day, { startTime: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <span className={styles.timeFieldLabel}>End time</span>
                      <Select
                        aria-label={`${d.day} end time`}
                        value={d.endTime}
                        disabled={!canEdit || isSaving}
                        hasError={Boolean(err)}
                        options={SCHEDULE_TIME_OPTIONS}
                        onChange={(e) =>
                          updateDay(d.day, { endTime: e.target.value })
                        }
                      />
                      {err && (
                        <p
                          role="alert"
                          style={{
                            margin: "4px 0 0",
                            fontSize: "var(--text-caption-size)",
                            color: "var(--color-error)",
                            fontWeight: 500,
                          }}
                        >
                          {err}
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <span className={styles.closedText}>Closed</span>
                )}
              </div>
            );
          })}
        </div>

        {canEdit && (
          <div
            style={{
              marginTop: "12px",
              paddingTop: "18px",
              borderTop: "1px solid var(--color-border-subtle)",
              display: "flex",
              justifyContent: "flex-end",
              gap: "10px",
              flexWrap: "wrap",
            }}
          >
            <Button
              type="button"
              variant="secondary"
              size="compact"
              disabled={!isDirty || isSaving}
              onClick={handleReset}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="compact"
              loading={isSaving}
              loadingText="Saving..."
            >
              Save changes
            </Button>
          </div>
        )}
      </form>
    </Card>
  );
}

export function WorkingScheduleView() {
  const { organizationId, permissions } = useOrganizationContext();
  const { schedule, loading, error, refresh } =
    useWorkingSchedule(organizationId);

  return (
    <div>
      <PageHeader
        eyebrow="ORGANIZATION WORKSPACE"
        title="Working Schedule Settings"
        description="Set the days and hours your organization is available."
      />

      {loading && (
        <Card padding="lg">
          <Skeleton width="35%" height="18px" />
          <div style={{ marginTop: "18px" }}>
            <Skeleton width="100%" height="260px" />
          </div>
        </Card>
      )}

      {!loading && error && (
        <Card padding="md">
          <ErrorState
            message={error}
            action={
              <div>
                <Button variant="secondary" size="compact" onClick={refresh}>
                  Try again
                </Button>
              </div>
            }
          />
        </Card>
      )}

      {!loading && !error && schedule && (
        <ScheduleEditor
          key={`${schedule.timeZone}-${JSON.stringify(schedule.days)}`}
          initial={schedule}
          canEdit={permissions.canManageSchedule}
          onSaved={() => {
            void refresh();
          }}
        />
      )}
    </div>
  );
}
