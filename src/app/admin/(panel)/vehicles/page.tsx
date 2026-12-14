"use client";
import { ResourcePage } from "@/features/admin/components/ResourcePage";
import { vehicleFields } from "@/features/admin/schemas/specs";

export default function Page() {
  return <ResourcePage title="Vehicles" path="admin/vehicle-categories" spec={vehicleFields} preferred={["name", "examples", "seatingCapacity", "hasAc", "isActive"]} />;
}
