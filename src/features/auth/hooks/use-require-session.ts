"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LOGIN_PATHS } from "@/config/auth";
import { useSession } from "@/shared/auth";

/**
 * Guard for the screens that read the browser session (customer area, demo payment): a logged-out
 * visitor goes to /login and comes back here afterwards.
 * Returns the session: undefined while checking, null when logged out (and about to be redirected).
 * Render nothing private until it is a value.
 */
export function useRequireSession() {
  const path = usePathname();
  const router = useRouter();
  const session = useSession();

  useEffect(() => {
    if (session === null) router.replace(`${LOGIN_PATHS.customer}?next=${encodeURIComponent(path)}`);
  }, [session, path, router]);

  return session;
}
