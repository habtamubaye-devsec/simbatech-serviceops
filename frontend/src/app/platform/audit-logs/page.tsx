import React, { Suspense } from "react";
import type { Metadata } from "next";
import { PlatformLayout } from "@/components/platform/PlatformLayout";
import { AuditLogsView } from "@/components/platform/audit/AuditLogsView";
import { LoadingState } from "@/components/common/LoadingState";

export const metadata: Metadata = {
  title: "Platform Audit Logs | Simbatech ServiceOps",
};

export default function PlatformAuditLogsPage() {
  return (
    <PlatformLayout headerTitle="Platform Audit Logs" activeNav="audit-logs">
      <Suspense fallback={<LoadingState message="Loading audit logs..." />}>
        <AuditLogsView />
      </Suspense>
    </PlatformLayout>
  );
}
