"use client";

import React, { useState } from "react";
import { ORGANIZATION_MESSAGES } from "@/constants/organization";
import { useOrganizationContext } from "@/hooks/useOrganizationContext";
import { useServiceCategories } from "@/hooks/useServiceCategories";
import { OrganizationWorkspaceError } from "@/services/organization-workspace.service";
import type { CategoryStatus, ServiceCategory } from "@/types/organization";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ToggleSwitch } from "@/components/ui/ToggleSwitch";
import { useToast } from "@/components/ui/Toast";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { FormError } from "@/components/form/FormError";
import { FormField, useFormFieldContext } from "@/components/form/FormField";
import { FormHelperText } from "@/components/form/FormHelperText";
import { FormLabel } from "@/components/form/FormLabel";
import { DataTable, type DataTableColumn } from "@/components/table/DataTable";
import { PageHeader } from "@/components/platform/PageHeader";

function BoundInput(props: React.ComponentProps<typeof Input>) {
  const ctx = useFormFieldContext();
  return (
    <Input
      id={ctx?.inputId}
      aria-describedby={ctx?.hasError ? ctx.errorId : ctx?.helperId}
      hasError={ctx?.hasError}
      {...props}
    />
  );
}

function ServiceCategoryForm({
  mode,
  initial,
  onCancel,
  onSubmit,
}: {
  mode: "create" | "edit";
  initial?: ServiceCategory;
  onCancel: () => void;
  onSubmit: (payload: {
    name: string;
    description: string;
    status: CategoryStatus;
  }) => Promise<void>;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [status, setStatus] = useState<CategoryStatus>(
    initial?.status ?? "ACTIVE"
  );
  const [nameError, setNameError] = useState<string | undefined>(undefined);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!name.trim()) {
      setNameError(ORGANIZATION_MESSAGES.CATEGORY_NAME_REQUIRED);
      return;
    }

    setNameError(undefined);
    setIsSaving(true);
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim(),
        status,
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
        <Alert variant="error" title="Unable to save category">
          {submitError}
        </Alert>
      )}

      <FormField error={nameError}>
        <FormLabel required>Category name</FormLabel>
        <BoundInput
          value={name}
          placeholder="Installation"
          disabled={isSaving}
          onChange={(e) => {
            setName(e.target.value);
            if (nameError) setNameError(undefined);
          }}
        />
        {nameError ? (
          <FormError>{nameError}</FormError>
        ) : (
          <FormHelperText>
            Use a distinct name to help your team find the right service.
          </FormHelperText>
        )}
      </FormField>

      <FormField>
        <FormLabel>Description (optional)</FormLabel>
        <BoundInput
          value={description}
          placeholder="Equipment and system installation"
          disabled={isSaving}
          onChange={(e) => setDescription(e.target.value)}
        />
      </FormField>

      {mode === "edit" && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "10px 12px",
            borderRadius: "var(--radius-control)",
            border: "1px solid var(--color-border-subtle)",
            backgroundColor: "var(--color-bg)",
          }}
        >
          <div>
            <div
              style={{
                fontSize: "var(--text-label-size)",
                fontWeight: 600,
                color: "var(--color-text-heading)",
              }}
            >
              Category status
            </div>
            <div
              style={{
                fontSize: "var(--text-caption-size)",
                color: "var(--color-text-secondary)",
              }}
            >
              {status === "ACTIVE"
                ? "Active — available for service operations"
                : "Inactive — hidden from new selections"}
            </div>
          </div>
          <ToggleSwitch
            checked={status === "ACTIVE"}
            disabled={isSaving}
            label="Category active status"
            onChange={(checked) => setStatus(checked ? "ACTIVE" : "INACTIVE")}
          />
        </div>
      )}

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
          loadingText={mode === "create" ? "Adding..." : "Saving..."}
        >
          {mode === "create" ? "Add category" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}

export function ServiceCategoriesView() {
  const { organizationId, permissions } = useOrganizationContext();
  const {
    categories,
    loading,
    error,
    refresh,
    createCategory,
    updateCategory,
  } = useServiceCategories(organizationId);
  const { showToast } = useToast();

  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingCategory, setEditingCategory] =
    useState<ServiceCategory | null>(null);

  const closeModal = () => {
    setModalMode(null);
    setEditingCategory(null);
  };

  const columns: DataTableColumn<ServiceCategory>[] = [
    {
      key: "name",
      header: "CATEGORY NAME",
      render: (cat) => (
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span
            style={{
              fontWeight: 600,
              color: "var(--color-text-heading)",
            }}
          >
            {cat.name}
          </span>
          {cat.status === "INACTIVE" && <StatusBadge status="INACTIVE" />}
        </div>
      ),
    },
    {
      key: "description",
      header: "DESCRIPTION",
      render: (cat) => (
        <span style={{ color: "var(--color-text-secondary)" }}>
          {cat.description || "—"}
        </span>
      ),
    },
    {
      key: "action",
      header: "ACTION",
      align: "right",
      render: (cat) =>
        permissions.canManageCategories ? (
          <button
            type="button"
            aria-label={`Edit ${cat.name}`}
            onClick={() => {
              setEditingCategory(cat);
              setModalMode("edit");
            }}
            style={{
              border: "none",
              background: "transparent",
              padding: "4px 6px",
              fontSize: "var(--text-label-size)",
              fontWeight: 600,
              color: "var(--color-accent)",
              cursor: "pointer",
            }}
          >
            Edit
          </button>
        ) : (
          <StatusBadge status={cat.status} />
        ),
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="ORGANIZATION WORKSPACE"
        title="Service Categories"
        description="Organize the types of service your company provides."
      />

      <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
        <Card padding="md">
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              paddingBottom: "16px",
              marginBottom: "8px",
              borderBottom: "1px solid var(--color-border-subtle)",
            }}
          >
            <div>
              <h2
                style={{
                  margin: 0,
                  fontSize: "16px",
                  fontWeight: 700,
                  color: "var(--color-text-heading)",
                }}
              >
                All categories
              </h2>
              <p
                style={{
                  margin: "3px 0 0",
                  fontSize: "var(--text-caption-size)",
                  color: "var(--color-text-muted)",
                }}
              >
                {categories.length} service{" "}
                {categories.length === 1 ? "category" : "categories"}
              </p>
            </div>

            {permissions.canManageCategories && (
              <Button
                type="button"
                variant="primary"
                size="compact"
                onClick={() => {
                  setEditingCategory(null);
                  setModalMode("create");
                }}
              >
                + Add category
              </Button>
            )}
          </div>

          <DataTable
            columns={columns}
            data={categories}
            rowKey={(cat) => cat.id}
            loading={loading}
            errorState={
              error ? (
                <ErrorState
                  message={`Your categories could not be loaded. ${error}`}
                  action={
                    <div>
                      <Button
                        variant="primary"
                        size="compact"
                        onClick={refresh}
                      >
                        Try again
                      </Button>
                    </div>
                  }
                />
              ) : undefined
            }
            emptyState={
              <EmptyState
                title="No service categories yet"
                description="Organize your company's services so your team can recognize them at a glance."
                action={
                  permissions.canManageCategories ? (
                    <Button
                      variant="primary"
                      size="compact"
                      onClick={() => {
                        setEditingCategory(null);
                        setModalMode("create");
                      }}
                    >
                      + Add category
                    </Button>
                  ) : undefined
                }
              />
            }
            renderMobileCard={(cat) => (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px",
                  }}
                >
                  <span
                    style={{
                      fontSize: "14px",
                      fontWeight: 600,
                      color: "var(--color-text-heading)",
                    }}
                  >
                    {cat.name}
                  </span>
                  {cat.status === "INACTIVE" && (
                    <StatusBadge status="INACTIVE" />
                  )}
                </div>
                <div
                  style={{
                    fontSize: "12px",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  {cat.description || "—"}
                </div>
                {permissions.canManageCategories && (
                  <div style={{ marginTop: "4px" }}>
                    <button
                      type="button"
                      aria-label={`Edit ${cat.name}`}
                      onClick={() => {
                        setEditingCategory(cat);
                        setModalMode("edit");
                      }}
                      style={{
                        border: "none",
                        background: "transparent",
                        padding: 0,
                        fontSize: "13px",
                        fontWeight: 600,
                        color: "var(--color-accent)",
                        cursor: "pointer",
                      }}
                    >
                      Edit
                    </button>
                  </div>
                )}
              </div>
            )}
            footer={
              categories.length > 0 ? (
                <div
                  style={{
                    paddingTop: "14px",
                    borderTop: "1px solid var(--color-border-subtle)",
                    fontSize: "var(--text-caption-size)",
                    color: "var(--color-text-muted)",
                  }}
                >
                  Showing {categories.length} of {categories.length}{" "}
                  {categories.length === 1 ? "category" : "categories"}
                </div>
              ) : undefined
            }
          />
        </Card>

        <div
          style={{
            padding: "14px 16px",
            borderRadius: "var(--radius-control)",
            border: "1px solid var(--color-border-subtle)",
            backgroundColor: "var(--color-surface-muted)",
            fontSize: "var(--text-label-size)",
            color: "var(--color-text-secondary)",
          }}
        >
          Categories describe your services. Keep names short, distinct, and
          easy for your team to recognize.
        </div>
      </div>

      <Modal
        open={modalMode !== null}
        onClose={closeModal}
        title={
          modalMode === "create"
            ? "Add service category"
            : "Edit service category"
        }
        description={
          modalMode === "create"
            ? "Create a new service category for your organization."
            : "Update the service category details below."
        }
      >
        {modalMode && (
          <ServiceCategoryForm
            key={editingCategory?.id ?? "new"}
            mode={modalMode}
            initial={editingCategory ?? undefined}
            onCancel={closeModal}
            onSubmit={async (payload) => {
              if (modalMode === "create") {
                await createCategory(payload);
                showToast(ORGANIZATION_MESSAGES.CATEGORY_CREATED, "success");
              } else if (editingCategory) {
                await updateCategory(editingCategory.id, payload);
                showToast(ORGANIZATION_MESSAGES.CATEGORY_UPDATED, "success");
              }
              closeModal();
            }}
          />
        )}
      </Modal>
    </div>
  );
}
