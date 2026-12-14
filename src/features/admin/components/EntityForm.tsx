"use client";

import { useState } from "react";
import { errorMessage } from "@/shared/api/api-error";
import { buildPayload, initialValues, type FieldSpec, type Values } from "@/features/admin/schemas/form";
import { cell, type Row } from "@/features/admin/utils/rows";
import { useAdminQuery } from "../hooks/use-admin";
import { Button } from "@/components/common/Button";
import { FormError } from "@/components/common/FormError";

type Props = {
  spec: FieldSpec[];
  row?: Row | null;
  submitLabel: string;
  /** Must reject (throw) when the save fails; the message is shown under the form. */
  onSubmit: (payload: Record<string, unknown>) => Promise<unknown>;
  onDone?: (data: unknown) => void;
  onCancel?: () => void;
};

function RefSelect({ f, value, onChange }: { f: FieldSpec; value: string; onChange: (v: string) => void }) {
  const { rows, loading, error } = useAdminQuery(f.refPath ?? null);
  const valueKey = f.refValue ?? "id";
  const labelKey = f.refLabel ?? "name";
  return (
    <>
      <select className="field-control" value={value} onChange={(e) => onChange(e.target.value)} disabled={loading}>
        <option value="">{loading ? "Loading..." : f.required ? "Choose..." : "Any / none"}</option>
        {rows.map((r) => (
          <option key={String(r[valueKey])} value={String(r[valueKey])}>
            {cell(r[labelKey])}
          </option>
        ))}
      </select>
      {error && <FormError as="span">{error}</FormError>}
    </>
  );
}

export function EntityForm({ spec, row, submitLabel, onSubmit, onDone, onCancel }: Props) {
  const [values, setValues] = useState<Values>(() => initialValues(spec, row));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (name: string, v: Values[string]) => setValues((cur) => ({ ...cur, [name]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const built = buildPayload(spec, values);
    setErrors(built.errors);
    setApiError("");
    if (Object.keys(built.errors).length > 0) return;

    setBusy(true);
    try {
      const data = await onSubmit(built.payload);
      setBusy(false);
      onDone?.(data);
    } catch (err) {
      setBusy(false);
      setApiError(errorMessage(err));
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
      {spec.map((f) => {
        const v = values[f.name];
        return (
          <div key={f.name} className={f.type === "textarea" || f.type === "multi" ? "sm:col-span-2" : ""}>
            {f.group && <h3 className="mb-2 mt-2 text-sm font-semibold sm:col-span-2">{f.group}</h3>}
            {f.type === "bool" ? (
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={Boolean(v)} onChange={(e) => set(f.name, e.target.checked)} />
                {f.label}
              </label>
            ) : (
              <>
                <label className="field-label" htmlFor={`f-${f.name}`}>
                  {f.label}
                  {f.required && " *"}
                </label>
                {f.type === "select" ? (
                  <select id={`f-${f.name}`} className="field-control" value={String(v)} onChange={(e) => set(f.name, e.target.value)}>
                    <option value="">{f.required ? "Choose..." : "Default"}</option>
                    {f.options?.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                ) : f.type === "ref" ? (
                  <RefSelect f={f} value={String(v)} onChange={(x) => set(f.name, x)} />
                ) : f.type === "multi" ? (
                  <div className="flex flex-wrap gap-3">
                    {f.options?.map((o) => {
                      const list = Array.isArray(v) ? v : [];
                      const on = list.includes(o.value);
                      return (
                        <label key={o.value} className="flex items-center gap-1.5 text-sm">
                          <input
                            type="checkbox"
                            checked={on}
                            onChange={() => set(f.name, on ? list.filter((x) => x !== o.value) : [...list, o.value])}
                          />
                          {o.label}
                        </label>
                      );
                    })}
                  </div>
                ) : f.type === "textarea" ? (
                  <textarea id={`f-${f.name}`} className="field-control" rows={3} value={String(v)} onChange={(e) => set(f.name, e.target.value)} />
                ) : (
                  <input
                    id={`f-${f.name}`}
                    className="field-control"
                    type={f.type === "number" ? "number" : f.type === "time" ? "text" : f.type === "datetime" ? "datetime-local" : "text"}
                    step={f.type === "number" ? "any" : undefined}
                    placeholder={f.type === "time" ? "HH:MM" : undefined}
                    value={String(v)}
                    onChange={(e) => set(f.name, e.target.value)}
                  />
                )}
              </>
            )}
            {f.hint && <p className="mt-1 text-xs text-muted-foreground">{f.hint}</p>}
            {errors[f.name] && <FormError>{errors[f.name]}</FormError>}
          </div>
        );
      })}

      {apiError && (
        <FormError className="sm:col-span-2">
          {apiError}
        </FormError>
      )}
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit" size="none" disabled={busy}>
          {busy ? "Saving..." : submitLabel}
        </Button>
        {onCancel && (
          <Button variant="outline" size="none" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
