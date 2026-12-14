"use client";

import { useState } from "react";
import { errorMessage } from "@/shared/api/api-error";
import { buildPayload, initialValues, type FieldSpec, type Values } from "../schemas/form";
import type { Row } from "../utils/rows";
import { adminLogout } from "../api/admin.service";
import { useAdminLogin } from "./use-admin";

type EntityFormOptions = {
  spec: FieldSpec[];
  row?: Row | null;
  /** Must reject (throw) when the save fails; the message is shown under the form. */
  onSubmit: (payload: Record<string, unknown>) => Promise<unknown>;
  onDone?: (data: unknown) => void;
};

/** A spec-driven admin form: values, field checks from the spec, saving and the API error. */
export function useEntityForm({ spec, row, onSubmit, onDone }: EntityFormOptions) {
  const [values, setValues] = useState<Values>(() => initialValues(spec, row));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (name: string, v: Values[string]) => setValues((cur) => ({ ...cur, [name]: v }));

  async function submit() {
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

  return { values, set, errors, apiError, busy, submit };
}

/** Admin sign-in: credentials, the login call and the error to show. Opens /admin on success. */
export function useAdminLoginForm() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const login = useAdminLogin();

  async function submit() {
    try {
      await login.mutateAsync({ identifier, password });
      window.location.assign("/admin");
    } catch {
      /* the message is returned below as `error` */
    }
  }

  return {
    identifier,
    setIdentifier,
    password,
    setPassword,
    busy: login.isPending,
    canSubmit: !login.isPending && identifier !== "" && password !== "",
    error: login.isError ? errorMessage(login.error, "Login failed.") : "",
    submit,
  };
}

/** Signs the admin out of the API and opens the admin login page. */
export async function signOutAdmin() {
  await adminLogout();
  window.location.assign("/admin/login");
}
