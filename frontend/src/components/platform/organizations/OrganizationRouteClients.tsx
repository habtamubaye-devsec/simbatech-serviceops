"use client";

import { useParams } from "next/navigation";
import { OrganizationDetailsView } from "./OrganizationDetailsView";
import { EditOrganizationView } from "./EditOrganizationView";
import { OrganizationStatusView } from "./OrganizationStatusView";

function useOrgIdParam(): string {
  const params = useParams<{ id: string }>();
  return typeof params?.id === "string" ? params.id : "";
}

export function OrganizationDetailsRouteClient() {
  const id = useOrgIdParam();
  return <OrganizationDetailsView id={id} />;
}

export function EditOrganizationRouteClient() {
  const id = useOrgIdParam();
  return <EditOrganizationView id={id} />;
}

export function OrganizationStatusRouteClient() {
  const id = useOrgIdParam();
  return <OrganizationStatusView id={id} />;
}
