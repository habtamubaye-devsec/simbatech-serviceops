"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { DEFAULT_DEMO_ORGANIZATION_ID } from "@/data/demo/organization/organization";
import { useAuth } from "@/hooks/useAuth";
import type { UserProfile } from "@/types/auth";
import type {
  OrganizationPermissions,
  OrganizationWorkspaceStatus,
} from "@/types/organization";
import { getOrganizationPermissions } from "@/utils/permissions";

interface OrganizationContextValue {
  organizationId: string;
  organizationName: string;
  organizationStatus: OrganizationWorkspaceStatus;
  currentUser: UserProfile | null;
  currentUserRole: string | null;
  permissions: OrganizationPermissions;
  setOrganizationName: (name: string) => void;
}

const OrganizationContext = createContext<OrganizationContextValue | null>(
  null
);

export function OrganizationContextProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, status } = useAuth();
  const [nameOverride, setNameOverride] = useState<string | null>(null);

  const organizationId = DEFAULT_DEMO_ORGANIZATION_ID;
  const organizationName =
    nameOverride ?? user?.organization ?? "Simbatech Services";

  const permissions = useMemo(
    () =>
      getOrganizationPermissions(
        status === "authenticated" ? user?.role : null,
        user?.hasRestrictedAccess
      ),
    [status, user?.role, user?.hasRestrictedAccess]
  );

  const setOrganizationName = useCallback((name: string) => {
    setNameOverride(name);
  }, []);

  const value = useMemo<OrganizationContextValue>(
    () => ({
      organizationId,
      organizationName,
      organizationStatus: "ACTIVE",
      currentUser: user,
      currentUserRole: user?.role ?? null,
      permissions,
      setOrganizationName,
    }),
    [organizationId, organizationName, user, permissions, setOrganizationName]
  );

  return (
    <OrganizationContext.Provider value={value}>
      {children}
    </OrganizationContext.Provider>
  );
}

export function useOrganizationContext(): OrganizationContextValue {
  const ctx = useContext(OrganizationContext);
  if (!ctx) {
    throw new Error(
      "useOrganizationContext must be used within OrganizationContextProvider"
    );
  }
  return ctx;
}
