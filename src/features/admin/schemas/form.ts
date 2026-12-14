// features/admin/form.ts: describes a form as DATA, then builds the request body from it.
// One small spec per API request shape (city, vehicle, pricing rule ...) gives us
// create AND edit forms without hand-writing each one. Pure code, no React.
import type { Row } from "@/features/admin/utils/rows";

export type FieldSpec = {
  name: string;
  label: string;
  type: "text" | "textarea" | "number" | "bool" | "select" | "multi" | "time" | "datetime" | "ref";
  required?: boolean;
  options?: { value: string; label: string }[]; // select, multi
  refPath?: string; // ref: list to load the choices from, e.g. "admin/cities"
  refLabel?: string; // ref: field shown to the user (default "name")
  refValue?: string; // ref: field sent to the API (default "id")
  hint?: string;
  defaultValue?: string | boolean | string[];
  group?: string; // heading shown above the first field of a group
};

export type Value = string | boolean | string[];
export type Values = Record<string, Value>;

export function initialValues(spec: FieldSpec[], row?: Row | null): Values {
  const out: Values = {};
  for (const f of spec) {
    const raw = row ? row[f.name] : undefined;

    if (f.type === "bool") out[f.name] = typeof raw === "boolean" ? raw : Boolean(f.defaultValue ?? false);
    else if (f.type === "multi") out[f.name] = Array.isArray(raw) ? raw.map(String) : Array.isArray(f.defaultValue) ? f.defaultValue : [];
    else if (f.type === "datetime") out[f.name] = ""; // never pre-filled: the API stores UTC, the box takes local time
    else if (raw === null || raw === undefined) out[f.name] = typeof f.defaultValue === "string" ? f.defaultValue : "";
    else out[f.name] = String(raw);
  }
  return out;
}

/** Checks the values and builds the JSON body. Empty optional fields are left out. */
export function buildPayload(
  spec: FieldSpec[],
  values: Values,
): { payload: Record<string, unknown>; errors: Record<string, string> } {
  const payload: Record<string, unknown> = {};
  const errors: Record<string, string> = {};

  for (const f of spec) {
    const v = values[f.name];

    if (f.type === "bool") {
      payload[f.name] = Boolean(v);
      continue;
    }
    if (f.type === "multi") {
      const list = Array.isArray(v) ? v : [];
      if (f.required && list.length === 0) errors[f.name] = "Choose at least one";
      payload[f.name] = list;
      continue;
    }

    const text = typeof v === "string" ? v.trim() : "";
    if (!text) {
      if (f.required) errors[f.name] = "Required";
      continue;
    }

    if (f.type === "number") {
      const n = Number(text);
      if (!Number.isFinite(n)) errors[f.name] = "Enter a number";
      else payload[f.name] = n;
    } else if (f.type === "time") {
      if (/^\d{2}:\d{2}$/.test(text)) payload[f.name] = text;
      else errors[f.name] = "Use HH:MM, e.g. 22:00";
    } else if (f.type === "datetime") {
      // The box gives "2026-12-24T07:00". The API wants India time with an offset.
      if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(text)) payload[f.name] = `${text}:00+05:30`;
      else errors[f.name] = "Choose a date and time";
    } else {
      payload[f.name] = text;
    }
  }
  return { payload, errors };
}
