"use client";

import { useAdminLoginForm } from "../hooks/use-admin-forms";
import { Button } from "@/components/common/Button";
import { FormError } from "@/components/common/FormError";
import { PasswordInput, TextInput } from "@/components/form";

export function AdminLoginForm() {
  const { control, busy, canSubmit, error, submit } = useAdminLoginForm();

  return (
    <form onSubmit={submit} noValidate className="panel mx-auto mt-24 w-full max-w-sm space-y-4 p-6">
      <h1 className="text-xl font-semibold">Admin login</h1>
      <TextInput control={control} name="identifier" label="Email or mobile" autoComplete="username" />
      <PasswordInput control={control} name="password" label="Password" autoComplete="current-password" />
      <FormError>{error}</FormError>
      <Button type="submit" size="none" className="w-full" disabled={!canSubmit}>
        {busy ? "Signing in..." : "Sign in"}
      </Button>
    </form>
  );
}
