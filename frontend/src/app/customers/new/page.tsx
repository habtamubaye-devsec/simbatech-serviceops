import type { Metadata } from "next";
import { OrganizationLayout } from "@/components/organization/OrganizationLayout";
import { CustomerForm } from "@/components/customers/CustomerForm";

export const metadata: Metadata = {
  title: "Create Customer | Simbatech ServiceOps",
};

export default function CreateCustomerPage() {
  return (
    <OrganizationLayout
      breadcrumbRoot="Customer Management"
      breadcrumbLabel="Create Customer"
      activeNav="customers"
    >
      <CustomerForm mode="create" />
    </OrganizationLayout>
  );
}
