"use client";
import { ResourcePage } from "@/features/admin/components/ResourcePage";
import { pricingFields } from "@/features/admin/schemas/specs";

export default function Page() {
  return (
    <ResourcePage
      title="Pricing rules"
      path="admin/pricing-rules"
      spec={pricingFields}
      preferred={["name", "serviceType", "method", "baseFare", "perKmRate", "minimumFare", "isActive"]}
      note="Customers see fares only when a matching active rule exists for the trip type, vehicle and city. Test a rule in Fare preview."
    />
  );
}
