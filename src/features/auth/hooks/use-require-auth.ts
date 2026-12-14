"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { LOGIN_PATHS } from "@/config/auth";
import { useAuthStatus, type AuthScope } from "@/shared/auth/token-store";

/**
 * "checking" | "in" | "out" for a scope. When "out", opens that scope's login page
 * (customers come back to `next` afterwards).
 */
export function useRequireAuth(scope: AuthScope = "customer", next?: string) {
  const router = useRouter();
  const status = useAuthStatus(scope);

  useEffect(() => {
    if (status !== "out") return;
    const login = LOGIN_PATHS[scope];
    router.replace(scope === "customer" && next ? `${login}?next=${encodeURIComponent(next)}` : login);
  }, [status, scope, next, router]);

  return status;
}
