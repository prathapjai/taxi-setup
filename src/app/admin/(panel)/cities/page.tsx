"use client";
import { ResourcePage } from "@/features/admin/components/ResourcePage";
import { cityFields } from "@/features/admin/schemas/specs";

export default function Page() {
  return <ResourcePage title="Cities" path="admin/cities" spec={cityFields} preferred={["name", "state", "serviceTypes", "isActive"]} />;
}
