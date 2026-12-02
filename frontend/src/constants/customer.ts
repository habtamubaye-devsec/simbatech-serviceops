export const CUSTOMER_ROUTES = {
  LIST: "/customers",
  CREATE: "/customers/new",
  DETAILS: (customerId: string) => `/customers/${customerId}`,
  EDIT: (customerId: string) => `/customers/${customerId}/edit`,
  LOCATIONS: (customerId: string) => `/customers/${customerId}/locations`,
  CREATE_LOCATION: (customerId: string) =>
    `/customers/${customerId}/locations/new`,
  LOCATION_DETAILS: (customerId: string, locationId: string) =>
    `/customers/${customerId}/locations/${locationId}`,
  EDIT_LOCATION: (customerId: string, locationId: string) =>
    `/customers/${customerId}/locations/${locationId}/edit`,
} as const;

export const CUSTOMERS_PAGE_SIZE = 8;
export const LOCATIONS_PAGE_SIZE = 8;

export const CUSTOMER_STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
];

export const LOCATION_TYPE_OPTIONS = [
  { value: "", label: "Select location type" },
  { value: "Headquarters", label: "Headquarters" },
  { value: "Branch office", label: "Branch office" },
  { value: "Service depot", label: "Service depot" },
  { value: "Warehouse", label: "Warehouse" },
  { value: "Plant / Facility", label: "Plant / Facility" },
  { value: "Retail site", label: "Retail site" },
];

export const COUNTRY_OPTIONS = [
  { value: "", label: "Select country" },
  { value: "Kenya", label: "Kenya" },
  { value: "Ethiopia", label: "Ethiopia" },
  { value: "Uganda", label: "Uganda" },
  { value: "Tanzania", label: "Tanzania" },
  { value: "Rwanda", label: "Rwanda" },
  { value: "United States", label: "United States" },
  { value: "United Kingdom", label: "United Kingdom" },
];

export const CUSTOMER_MESSAGES = {
  CUSTOMER_NAME_REQUIRED: "Enter a customer name.",
  CONTACT_NAME_REQUIRED: "Enter a contact name.",
  CUSTOMER_DUPLICATE: "A customer with this name already exists.",
  CUSTOMER_CREATED: "Customer created successfully.",
  CUSTOMER_UPDATED: "Customer updated successfully.",
  CUSTOMER_STATUS_UPDATED: "Customer status updated successfully.",
  CUSTOMER_NOT_FOUND: "We couldn't find that customer.",
  CUSTOMER_LOAD_ERROR:
    "Your records are safe. Check your connection and try again.",
  CUSTOMER_SAVE_ERROR:
    "We couldn't complete the request. Your entries are preserved. Check your connection and try again.",
  LOCATION_NAME_REQUIRED: "Enter a location name.",
  LOCATION_TYPE_REQUIRED: "Select a location type.",
  STREET_REQUIRED: "Enter the service street address.",
  CITY_REQUIRED: "Enter the city.",
  COUNTRY_REQUIRED: "Select a country.",
  LOCATION_CREATED: "Location created successfully.",
  LOCATION_UPDATED: "Location updated successfully.",
  LOCATION_NOT_FOUND: "We couldn't find that location.",
} as const;
