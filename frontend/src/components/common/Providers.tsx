"use client";

import React from "react";
import { AuthProvider } from "@/hooks/useAuth";
import { OrganizationContextProvider } from "@/hooks/useOrganizationContext";
import { ToastProvider } from "@/components/ui/Toast";
import { DemoQuickHelper } from "@/components/auth/DemoQuickHelper";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <OrganizationContextProvider>
          {children}
          <DemoQuickHelper />
        </OrganizationContextProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
