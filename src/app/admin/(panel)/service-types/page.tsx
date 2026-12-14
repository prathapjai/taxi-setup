"use client";
import { ResourcePage } from "@/features/admin/components/ResourcePage";
import { serviceTypeFields } from "@/features/admin/schemas/specs";

export default function Page() {
  return (
    <ResourcePage
      title="Trip types"
      path="admin/service-types"
      spec={serviceTypeFields}
      preferred={["key", "name", "isActive", "sortOrder"]}
      idField="key"
      canCreate={false}
      note="Trip types are fixed by the API. You can edit them but not add new ones."
    />
  );
}
