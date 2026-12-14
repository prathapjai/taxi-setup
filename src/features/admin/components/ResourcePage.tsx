"use client";

import { useState } from "react";
import type { FieldSpec } from "@/features/admin/schemas/form";
import type { Row } from "@/features/admin/utils/rows";
import { useAdminQuery, useAdminSave } from "../hooks/use-admin";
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
  const { rows, loading, error, reload } = useAdminQuery(path);
  const save = useAdminSave();
  const [editing, setEditing] = useState<Row | "new" | null>(null);

  const close = () => {
    setEditing(null);
    reload();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">{title}</h1>
        {canCreate && editing === null && (
          <Button size="none" onClick={() => setEditing("new")}>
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
            onSubmit={(payload) =>
              editing === "new"
                ? save.mutateAsync({ method: "POST", path, body: payload })
                : save.mutateAsync({ method: "PATCH", path: `${path}/${encodeURIComponent(String(editing[idField]))}`, body: payload })
            }
            onDone={close}
            onCancel={() => setEditing(null)}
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
              <button className="link-body text-sm" onClick={() => setEditing(row)}>
                Edit
              </button>
            )}
          />
        )}
      </div>
    </div>
  );
}
