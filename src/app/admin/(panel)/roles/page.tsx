"use client";
import { DataTable } from "@/features/admin/components/DataTable";
import { useAdminQuery } from "@/features/admin";

export default function Page() {
  const roles = useAdminQuery("roles");
  const perms = useAdminQuery("permissions");
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Roles and permissions</h1>
      <p className="text-sm text-muted-foreground">Read only. Roles are managed in the API.</p>
      <div className="panel p-4">
        <h2 className="mb-3 font-semibold">Roles</h2>
        {roles.loading ? <p className="text-sm">Loading...</p> : roles.error ? <p className="field-error">{roles.error}</p> : <DataTable rows={roles.rows} preferred={["key", "name", "description"]} />}
      </div>
      <div className="panel p-4">
        <h2 className="mb-3 font-semibold">Permissions</h2>
        {perms.loading ? <p className="text-sm">Loading...</p> : perms.error ? <p className="field-error">{perms.error}</p> : <DataTable rows={perms.rows} preferred={["key", "name", "description"]} />}
      </div>
    </div>
  );
}
