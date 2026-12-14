"use client";

import type { FieldSpec } from "@/features/admin/schemas/form";
import { useAdminResource } from "../hooks/use-admin-pages";
import ErrorState from "@/components/common/ErrorState";
import LoadingState from "@/components/common/LoadingState";
import { DataTable } from "@/features/admin/components/DataTable";
import { EntityForm } from "@/features/admin/components/EntityForm";
import { Button } from "@/components/common/Button";

type Props = {
  title: string;
  path: string; // list + create path, e.g. "admin/cities"
  spec: FieldSpec[];
  preferred: string[];
  idField?: string; // "id" for most, "key" for service types
  canCreate?: boolean;
  note?: string;
};

/** One list page with Add and Edit, for any admin resource that has a form spec. */
export function ResourcePage({ title, path, spec, preferred, idField = "id", canCreate = true, note }: Props) {
  const { rows, loading, error, reload, editing, add, edit, cancel, done, submit } = useAdminResource(path, idField);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">{title}</h1>
        {canCreate && editing === null && (
          <Button size="none" onClick={add}>
            Add new
          </Button>
        )}
      </div>
      {note && <p className="text-sm text-muted-foreground">{note}</p>}

      {editing !== null && (
        <div className="panel p-4">
          <h2 className="mb-3 font-semibold">{editing === "new" ? `New ${title.toLowerCase()}` : "Edit"}</h2>
          <EntityForm
            key={editing === "new" ? "new" : String(editing[idField])}
            spec={spec}
            row={editing === "new" ? null : editing}
            submitLabel={editing === "new" ? "Create" : "Save changes"}
            onSubmit={submit}
            onDone={done}
            onCancel={cancel}
          />
        </div>
      )}

      <div className="panel p-4">
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : (
          <DataTable
            rows={rows}
            preferred={preferred}
            actions={(row) => (
              <button className="link-body text-sm" onClick={() => edit(row)}>
                Edit
              </button>
            )}
          />
        )}
      </div>
    </div>
  );
}
