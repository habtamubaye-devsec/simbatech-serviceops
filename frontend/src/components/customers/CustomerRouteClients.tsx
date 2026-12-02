"use client";

import { useParams } from "next/navigation";
import { CustomerDetailsView } from "./CustomerDetailsView";
import { EditCustomerView } from "./EditCustomerView";
import { CustomerLocationsView } from "./CustomerLocationsView";
import { LocationDetailsView } from "./LocationDetailsView";
import {
  CreateLocationView,
  EditLocationView,
} from "./LocationWrapperViews";

export function CustomerDetailsRouteClient() {
  const params = useParams<{ customerId: string }>();
  const customerId =
    typeof params?.customerId === "string" ? params.customerId : "";
  return <CustomerDetailsView customerId={customerId} />;
}

export function EditCustomerRouteClient() {
  const params = useParams<{ customerId: string }>();
  const customerId =
    typeof params?.customerId === "string" ? params.customerId : "";
  return <EditCustomerView customerId={customerId} />;
}

export function CustomerLocationsRouteClient() {
  const params = useParams<{ customerId: string }>();
  const customerId =
    typeof params?.customerId === "string" ? params.customerId : "";
  return <CustomerLocationsView customerId={customerId} />;
}

export function CreateLocationRouteClient() {
  const params = useParams<{ customerId: string }>();
  const customerId =
    typeof params?.customerId === "string" ? params.customerId : "";
  return <CreateLocationView customerId={customerId} />;
}

export function LocationDetailsRouteClient() {
  const params = useParams<{ customerId: string; locationId: string }>();
  const customerId =
    typeof params?.customerId === "string" ? params.customerId : "";
  const locationId =
    typeof params?.locationId === "string" ? params.locationId : "";
  return (
    <LocationDetailsView customerId={customerId} locationId={locationId} />
  );
}

export function EditLocationRouteClient() {
  const params = useParams<{ customerId: string; locationId: string }>();
  const customerId =
    typeof params?.customerId === "string" ? params.customerId : "";
  const locationId =
    typeof params?.locationId === "string" ? params.locationId : "";
  return <EditLocationView customerId={customerId} locationId={locationId} />;
}
