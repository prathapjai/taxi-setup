"use client";

import { useState } from "react";
import { errorMessage } from "@/shared/api/api-error";
import { useAdminLogin } from "../hooks/use-admin";
import { Button } from "@/components/common/Button";
import { FormError } from "@/components/common/FormError";

export function AdminLoginForm() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const login = useAdminLogin();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await login.mutateAsync({ identifier, password });
      window.location.assign("/admin");
    } catch {
      /* the message is shown below from login.error */
    }
  }

  return (
    <form onSubmit={submit} className="panel mx-auto mt-24 w-full max-w-sm space-y-4 p-6">
      <h1 className="text-xl font-semibold">Admin login</h1>
      <div>
        <label className="field-label" htmlFor="adm-id">
          Email or mobile
        </label>
        <input id="adm-id" className="field-control" autoComplete="username" value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
      </div>
      <div>
        <label className="field-label" htmlFor="adm-pw">
          Password
        </label>
        <input id="adm-pw" type="password" className="field-control" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      {login.isError && (
        <FormError>
          {errorMessage(login.error, "Login failed.")}
        </FormError>
      )}
      <Button type="submit" size="none" className="w-full" disabled={login.isPending || !identifier || !password}>
        {login.isPending ? "Signing in..." : "Sign in"}
      </Button>
    </form>
  );
}
