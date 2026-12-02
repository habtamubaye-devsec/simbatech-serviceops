"use client";

import React, { useState } from "react";
import { ORGANIZATION_MESSAGES } from "@/constants/organization";
import { useOrganizationContext } from "@/hooks/useOrganizationContext";
import { usePriorities } from "@/hooks/usePriorities";
import { OrganizationWorkspaceError } from "@/services/organization-workspace.service";
import type { PriorityTone, ServicePriority } from "@/types/organization";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/common/Skeleton";
import { FormError } from "@/components/form/FormError";
import { FormField, useFormFieldContext } from "@/components/form/FormField";
import { FormLabel } from "@/components/form/FormLabel";
import { PageHeader } from "@/components/platform/PageHeader";
import { PriorityBadge } from "./PriorityBadge";

const TONE_ACCENT: Record<PriorityTone, string> = {
  high: "var(--color-error)",
  normal: "var(--color-accent)",
  low: "#64748B",
};

function BoundInput(props: React.ComponentProps<typeof Input>) {
  const ctx = useFormFieldContext();
  return (
    <Input
      id={ctx?.inputId}
      aria-describedby={ctx?.hasError ? ctx.errorId : undefined}
      hasError={ctx?.hasError}
      {...props}
    />
  );
}

function PriorityForm({
  priority,
  onCancel,
  onSubmit,
}: {
  priority: ServicePriority;
  onCancel: () => void;
  onSubmit: (payload: { name: string; description: string }) => Promise<void>;
}) {
  const [name, setName] = useState(priority.name);
  const [description, setDescription] = useState(priority.description);
  const [nameError, setNameError] = useState<string | undefined>(undefined);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!name.trim()) {
      setNameError(ORGANIZATION_MESSAGES.PRIORITY_NAME_REQUIRED);
      return;
    }

    setNameError(undefined);
    setIsSaving(true);
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim(),
      });
    } catch (err) {
      if (
        err instanceof OrganizationWorkspaceError &&
        err.code === "VALIDATION_ERROR"
      ) {
        setNameError(err.message);
      } else {
        setSubmitError(
          err instanceof OrganizationWorkspaceError
            ? err.message
            : ORGANIZATION_MESSAGES.SAVE_ERROR
        );
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      style={{ display: "flex", flexDirection: "column", gap: "16px" }}
    >
      {submitError && (
        <Alert variant="error" title="Unable to save changes">
          {submitError}
        </Alert>
      )}

      <FormField error={nameError}>
        <FormLabel required>Priority name</FormLabel>
        <BoundInput
          value={name}
          disabled={isSaving}
          onChange={(e) => {
            setName(e.target.value);
            if (nameError) setNameError(undefined);
          }}
        />
        <FormError>{nameError}</FormError>
      </FormField>

      <FormField>
        <FormLabel>Description</FormLabel>
        <BoundInput
          value={description}
          disabled={isSaving}
          onChange={(e) => setDescription(e.target.value)}
        />
      </FormField>

      <div>
        <div
          style={{
            fontSize: "var(--text-label-size)",
            fontWeight: 600,
            color: "var(--color-text-heading)",
            marginBottom: "6px",
          }}
        >
          Priority indicator
        </div>
        <PriorityBadge
          tone={priority.level}
          label={priority.indicatorLabel}
        />
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: "10px",
          paddingTop: "8px",
        }}
      >
        <Button
          type="button"
          variant="secondary"
          size="compact"
          disabled={isSaving}
          onClick={onCancel}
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
    </form>
  );
}

export function PrioritySettingsView() {
  const { organizationId, permissions } = useOrganizationContext();
  const { priorities, loading, error, refresh, updatePriority } =
    usePriorities(organizationId);
  const { showToast } = useToast();

  const [editingPriority, setEditingPriority] =
    useState<ServicePriority | null>(null);
  const [savedBanner, setSavedBanner] = useState(false);

  return (
    <div>
      <PageHeader
        eyebrow="ORGANIZATION WORKSPACE"
        title="Priority Settings"
        description="Define clear priority levels for your services."
      />

      {loading && (
        <Card padding="lg">
          <Skeleton width="40%" height="18px" />
          <div style={{ marginTop: "18px" }}>
            <Skeleton width="100%" height="160px" />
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

      {!loading && !error && (
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          {savedBanner && (
            <Alert variant="success" title="Changes saved">
              {ORGANIZATION_MESSAGES.PRIORITY_UPDATED}
            </Alert>
          )}

          <Card padding="lg">
            <div style={{ marginBottom: "18px" }}>
              <h2
                style={{
                  margin: 0,
                  fontSize: "16px",
                  fontWeight: 700,
                  color: "var(--color-text-heading)",
                }}
              >
                Service priority levels
              </h2>
              <p
                style={{
                  margin: "4px 0 0",
                  fontSize: "var(--text-label-size)",
                  color: "var(--color-text-secondary)",
                }}
              >
                Simple levels that help your team understand urgency.
              </p>
            </div>

            {priorities.length === 0 ? (
              <EmptyState
                title="No configured priorities"
                description="Priority levels have not been configured for this organization."
              />
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                {priorities.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "12px",
                      padding: "16px 18px",
                      borderRadius: "var(--radius-surface)",
                      border: "1px solid var(--color-border-subtle)",
                      backgroundColor: "var(--color-surface)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "14px",
                      }}
                    >
                      <span
                        aria-hidden="true"
                        style={{
                          width: "4px",
                          height: "36px",
                          borderRadius: "999px",
                          backgroundColor: TONE_ACCENT[item.level],
                          flexShrink: 0,
                        }}
                      />
                      <div>
                        <div
                          style={{
                            fontSize: "15px",
                            fontWeight: 700,
                            color: "var(--color-text-heading)",
                          }}
                        >
                          {item.name}
                        </div>
                        <div
                          style={{
                            marginTop: "2px",
                            fontSize: "var(--text-label-size)",
                            color: "var(--color-text-secondary)",
                          }}
                        >
                          {item.description}
                        </div>
                      </div>
                    </div>

                    {permissions.canManagePriorities && (
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        aria-label={`Edit ${item.name} priority`}
                        onClick={() => {
                          setSavedBanner(false);
                          setEditingPriority(item);
                        }}
                      >
                        Edit
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div
              style={{
                marginTop: "18px",
                padding: "14px 16px",
                borderRadius: "var(--radius-control)",
                border: "1px solid var(--color-border-subtle)",
                backgroundColor: "var(--color-surface-muted)",
                fontSize: "var(--text-label-size)",
                color: "var(--color-text-secondary)",
              }}
            >
              Priorities communicate urgency only. No response-time targets or
              advanced policies are configured here.
            </div>
          </Card>
        </div>
      )}

      <Modal
        open={Boolean(editingPriority)}
        onClose={() => setEditingPriority(null)}
        title="Edit priority"
        description="Update the priority name and urgency description."
      >
        {editingPriority && (
          <PriorityForm
            key={editingPriority.id}
            priority={editingPriority}
            onCancel={() => setEditingPriority(null)}
            onSubmit={async (payload) => {
              await updatePriority(editingPriority.id, payload);
              setEditingPriority(null);
              setSavedBanner(true);
              showToast(ORGANIZATION_MESSAGES.PRIORITY_UPDATED, "success");
            }}
          />
        )}
      </Modal>
    </div>
  );
}
