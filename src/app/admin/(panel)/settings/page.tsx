"use client";
import { useState } from "react";
import { EntityForm } from "@/features/admin/components/EntityForm";
import { settingsFields } from "@/features/admin/schemas/specs";
import { useAdminQuery, useAdminSave } from "@/features/admin";
import type { Row } from "@/features/admin/utils/rows";
import { FormError } from "@/components/common/FormError";

export default function Page() {
  const { data, loading, error, reload } = useAdminQuery("admin/settings");
  const save = useAdminSave();
  const [saved, setSaved] = useState(false);
  const row = data && typeof data === "object" && !Array.isArray(data) ? (data as Row) : null;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Settings</h1>
      <div className="panel p-4">
        {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : error ? <FormError>{error}</FormError> : (
          <EntityForm
            spec={settingsFields}
            row={row}
            submitLabel="Save settings"
            onSubmit={(payload) => save.mutateAsync({ method: "PATCH", path: "admin/settings", body: payload })}
            onDone={() => { setSaved(true); reload(); }}
          />
        )}
        {saved && <p className="mt-3 text-sm">Saved.</p>}
      </div>
    </div>
  );
}
