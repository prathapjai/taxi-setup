"use client";
import { EntityForm } from "@/features/admin/components/EntityForm";
import { settingsFields } from "@/features/admin/schemas/specs";
import { useAdminSettings } from "@/features/admin";
import { FormError } from "@/components/common/FormError";

export default function Page() {
  const { row, loading, error, saved, save, onSaved } = useAdminSettings();

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Settings</h1>
      <div className="panel p-4">
        {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : error ? <FormError>{error}</FormError> : (
          <EntityForm
            spec={settingsFields}
            row={row}
            submitLabel="Save settings"
            onSubmit={save}
            onDone={onSaved}
          />
        )}
        {saved && <p className="mt-3 text-sm">Saved.</p>}
      </div>
    </div>
  );
}
