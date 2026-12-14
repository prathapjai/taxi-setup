"use client";

import { useState } from "react";
import type { Row } from "../utils/rows";
import { useAdminAction, useAdminQuery, useAdminSave } from "./use-admin";

/** Admin bookings list: the status filter applies at once; reference and mobile apply on search(). */
export function useAdminBookings() {
  const [status, setStatus] = useState("");
  const [mobile, setMobile] = useState("");
  const [reference, setReference] = useState("");
  const [applied, setApplied] = useState({ mobile: "", reference: "" });
  const list = useAdminQuery("admin/bookings", { status, mobile: applied.mobile, reference: applied.reference });

  return {
    ...list,
    status,
    setStatus,
    mobile,
    setMobile,
    reference,
    setReference,
    search: () => setApplied({ mobile: mobile.trim(), reference: reference.trim() }),
  };
}

/** Admin payments list: the status filter applies at once; the booking reference applies on search(). */
export function useAdminPayments() {
  const [status, setStatus] = useState("");
  const [reference, setReference] = useState("");
  const [applied, setApplied] = useState("");
  const list = useAdminQuery("admin/payments", { status, reference: applied });

  return { ...list, status, setStatus, reference, setReference, search: () => setApplied(reference.trim()) };
}

/** Admin settings: the current record, saving it (PATCH) and the "Saved." notice. */
export function useAdminSettings() {
  const { data, loading, error, reload } = useAdminQuery("admin/settings");
  const save = useAdminSave();
  const [saved, setSaved] = useState(false);
  const row = data && typeof data === "object" && !Array.isArray(data) ? (data as Row) : null;

  return {
    row,
    loading,
    error,
    saved,
    save: (payload: Row) => save.mutateAsync({ method: "PATCH", path: "admin/settings", body: payload }),
    onSaved: () => {
      setSaved(true);
      reload();
    },
  };
}

/** One admin list with Add / Edit: which record is open in the form, and saving it (POST new, PATCH existing). */
export function useAdminResource(path: string, idField = "id") {
  const list = useAdminQuery(path);
  const save = useAdminSave();
  const [editing, setEditing] = useState<Row | "new" | null>(null);

  const submit = (payload: Row) =>
    editing === "new" || editing === null
      ? save.mutateAsync({ method: "POST", path, body: payload })
      : save.mutateAsync({ method: "PATCH", path: `${path}/${encodeURIComponent(String(editing[idField]))}`, body: payload });

  return {
    ...list,
    editing,
    add: () => setEditing("new"),
    edit: (row: Row) => setEditing(row),
    cancel: () => setEditing(null),
    /** After a save: close the form and reload the list. */
    done: () => {
      setEditing(null);
      list.reload();
    },
    submit,
  };
}

/** Fare preview: works out a fare from the pricing rules (no booking is created) and keeps the last result. */
export function useFarePreview() {
  const run = useAdminAction();
  const [result, setResult] = useState<unknown>(null);
  return {
    result,
    calculate: (payload: Row) => run.mutateAsync({ path: "admin/pricing-rules/preview", body: payload }),
    showResult: (data: unknown) => setResult(data),
  };
}
