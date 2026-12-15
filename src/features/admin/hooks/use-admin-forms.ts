"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { errorMessage } from "@/shared/api/api-error";
import { entitySchema, initialValues, type FieldSpec, type Values } from "../schemas/form";
import { adminLoginSchema, type AdminLoginValues } from "../schemas/admin-login.schema";
import type { Row } from "../utils/rows";
import { adminLogout } from "../api/admin.service";
import { useAdminLogin } from "./use-admin";
import { useResumeLogin } from "@/features/auth/hooks/use-resume-login";
import { safeAdminNext } from "@/shared/auth";

type EntityFormOptions = {
  spec: FieldSpec[];
  row?: Row | null;
  /** Must reject (throw) when the save fails; the message is shown under the form. */
  onSubmit: (payload: Record<string, unknown>) => Promise<unknown>;
  onDone?: (data: unknown) => void;
};

/**
 * A spec-driven admin form (react-hook-form + zod). entitySchema(spec) checks required fields, numbers,
 * HH:MM times and date-times, and its output IS the request body.
 */
export function useEntityForm({ spec, row, onSubmit, onDone }: EntityFormOptions) {
  const form = useForm<Values, unknown, Record<string, unknown>>({
    defaultValues: initialValues(spec, row),
    resolver: zodResolver(entitySchema(spec)),
  });
  const apiError = form.formState.errors.root?.server?.message ?? "";

  const submit = form.handleSubmit(async (payload) => {
    try {
      const data = await onSubmit(payload);
      onDone?.(data);
    } catch (err) {
      form.setError("root.server", { message: errorMessage(err) });
    }
  });

  return {
    control: form.control,
    apiError,
    busy: form.formState.isSubmitting,
    submit,
  };
}

/** Admin sign-in (react-hook-form + zod): credentials, the login call and the error to show. Opens ?next= (or /admin) on success. */
export function useAdminLoginForm() {
  useResumeLogin("admin");
  const login = useAdminLogin();
  const form = useForm<AdminLoginValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { identifier: "", password: "" },
  });
  const [identifier, password] = useWatch({ control: form.control, name: ["identifier", "password"] });

  const submit = form.handleSubmit(async (values) => {
    try {
      await login.mutateAsync(values);
      window.location.assign(safeAdminNext(new URLSearchParams(window.location.search).get("next")));
    } catch {
      /* the message is returned below as `error` */
    }
  });

  return {
    control: form.control,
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
