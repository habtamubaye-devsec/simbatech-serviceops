export type CustomerStatus = "ACTIVE" | "INACTIVE";

export interface CustomerRecord {
  id: string;
  organizationId: string;
  code: string;
  name: string;
  status: CustomerStatus;
  contactName: string;
  contactRole: string;
  email: string;
  phone: string;
  streetAddress: string;
  cityPostal: string;
  country: string;
  locationsCount: number;
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
}

export interface CustomerPayload {
  name: string;
  status: CustomerStatus;
  contactName: string;
  contactRole: string;
  email: string;
  phone: string;
  streetAddress: string;
  cityPostal: string;
  country: string;
}

export type LocationStatus = "ACTIVE" | "INACTIVE";

export type LocationType =
  | "Headquarters"
  | "Branch office"
  | "Service depot"
  | "Warehouse"
  | "Plant / Facility"
  | "Retail site";

export interface CustomerLocation {
  id: string;
  organizationId: string;
  customerId: string;
  code: string;
  name: string;
  type: LocationType;
  status: LocationStatus;
  streetAddress: string;
  city: string;
  regionCounty: string;
  postalCode: string;
  country: string;
  contactName: string;
  email: string;
  phone: string;
  accessNotes: string;
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
}

export interface CustomerLocationPayload {
  name: string;
  type: LocationType | "";
  status: LocationStatus;
  streetAddress: string;
  city: string;
  regionCounty: string;
  postalCode: string;
  country: string;
  contactName: string;
  email: string;
  phone: string;
  accessNotes: string;
}
