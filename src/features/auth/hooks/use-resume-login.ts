"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { RESUME_PARAM } from "@/config/auth";
import { safeAdminNext, safeNext } from "@/shared/auth";
import { restoreLoginCookie } from "@/shared/auth/login-cookie";
import type { AuthScope } from "@/shared/auth/token-store";

/**
 * For the login pages. src/proxy.ts sends people here when the "signed in" cookie is missing, but the login
 * saved in this browser may still be there (cookies cleared, or signed in before the cookie existed).
 * Then put the cookie back and return to the page. Only runs when the proxy asked for it (?resume=1), so a
 * login the API has refused still gets the form.
 */
export function useResumeLogin(scope: AuthScope) {
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (!params.has(RESUME_PARAM) || !restoreLoginCookie(scope)) return;
    const next = params.get("next");
    router.replace(scope === "admin" ? safeAdminNext(next) : safeNext(next));
  }, [scope, router]);
}
