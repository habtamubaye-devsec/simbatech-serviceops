import { initialDemoCustomers } from "./customers";
import { initialDemoLocations } from "./locations";
import type { CustomerLocation, CustomerRecord } from "@/types/customer";

interface TenantCustomerBucket {
  customers: Omit<CustomerRecord, "locationsCount">[];
  locations: CustomerLocation[];
  nextCustomerNum: number;
  nextLocationNum: number;
}

class DemoCustomerStore {
  private tenants = new Map<string, TenantCustomerBucket>();

  getTenant(organizationId: string): TenantCustomerBucket {
    const existing = this.tenants.get(organizationId);
    if (existing) return existing;

    const bucket: TenantCustomerBucket = {
      customers: initialDemoCustomers.map((c) => ({
        ...c,
        organizationId,
      })),
      locations: initialDemoLocations.map((l) => ({
        ...l,
        organizationId,
      })),
      nextCustomerNum: 125,
      nextLocationNum: 309,
    };
    this.tenants.set(organizationId, bucket);
    return bucket;
  }

  withLocationCounts(
    organizationId: string,
    customers: Omit<CustomerRecord, "locationsCount">[]
  ): CustomerRecord[] {
    const bucket = this.getTenant(organizationId);
    return customers.map((c) => ({
      ...c,
      locationsCount: bucket.locations.filter((l) => l.customerId === c.id)
        .length,
    }));
  }
}

export const demoCustomerStore = new DemoCustomerStore();
