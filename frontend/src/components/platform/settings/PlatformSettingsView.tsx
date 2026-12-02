"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PLATFORM_MESSAGES, PLATFORM_ROUTES } from "@/constants/platform";
import { usePlatformSettings } from "@/hooks/usePlatformSettings";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/common/Skeleton";
import { PageHeader } from "@/components/platform/PageHeader";

export function PlatformSettingsView() {
  const { settings, loading, error, refresh, saveSettings } =
    usePlatformSettings();
  const { showToast } = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const hasSettings = Boolean(settings && settings.items.length > 0);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings || !hasSettings) return;
    setIsSaving(true);
    try {
      await saveSettings(settings);
      showToast(PLATFORM_MESSAGES.SETTINGS_SAVED, "success");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Platform settings"
        description="Global configuration for Simbatech ServiceOps."
      />

      {loading && (
        <Card padding="lg">
          <Skeleton width="35%" height="18px" />
          <div style={{ marginTop: "12px" }}>
            <Skeleton width="60%" height="14px" />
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

      {!loading && !error && settings && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <Card padding="lg">
            <form onSubmit={handleSave}>
              <div
                style={{
                  paddingBottom: "18px",
                  borderBottom: "1px solid var(--color-border-subtle)",
                }}
              >
                <h2
                  style={{
                    margin: 0,
                    fontSize: "16px",
                    fontWeight: 700,
                    color: "var(--color-text-heading)",
                  }}
                >
                  Global configuration
                </h2>
                <p
                  style={{
                    margin: "6px 0 0",
                    fontSize: "var(--text-label-size)",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  Applies at platform level across customer organizations.
                </p>
              </div>

              {!hasSettings ? (
                <div
                  style={{
                    padding: "28px 0",
                    borderBottom: "1px solid var(--color-border-subtle)",
                  }}
                >
                  <h3
                    style={{
                      margin: 0,
                      fontSize: "15px",
                      fontWeight: 700,
                      color: "var(--color-text-heading)",
                    }}
                  >
                    No global configuration available
                  </h3>
                  <p
                    style={{
                      margin: "6px 0 0",
                      fontSize: "var(--text-label-size)",
                      color: "var(--color-text-secondary)",
                    }}
                  >
                    There are currently no configurable settings to display.
                  </p>
                </div>
              ) : (
                <div style={{ padding: "20px 0" }}>
                  {settings.items.map((item) => (
                    <div key={item.id}>{item.label}</div>
                  ))}
                </div>
              )}

              <div
                style={{
                  paddingTop: "18px",
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <Button
                  type="submit"
                  variant="primary"
                  size="compact"
                  loading={isSaving}
                  disabled={!hasSettings}
                >
                  Save changes
                </Button>
                {!hasSettings && (
                  <span
                    style={{
                      fontSize: "var(--text-caption-size)",
                      color: "var(--color-text-muted)",
                    }}
                  >
                    No changes to save
                  </span>
                )}
              </div>
            </form>
          </Card>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              gap: "10px",
              padding: "4px 2px",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: "var(--text-label-size)",
                  fontWeight: 700,
                  color: "var(--color-text-heading)",
                }}
              >
                Platform scope
              </div>
              <p
                style={{
                  margin: "4px 0 0",
                  fontSize: "var(--text-caption-size)",
                  color: "var(--color-text-secondary)",
                }}
              >
                Organization information and status are managed from
                Organizations.
              </p>
            </div>
            <Link
              href={PLATFORM_ROUTES.ORGANIZATIONS}
              style={{ textDecoration: "none" }}
            >
              <Button variant="secondary" size="compact">
                View organizations
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
