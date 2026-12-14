"use client";

import type { ReactNode } from "react";
import type { AuthScope } from "@/shared/auth/token-store";
import { useRequireAuth } from "../hooks/use-require-auth";

type Props = {
  children: ReactNode;
  /** Which login the page needs. Default "customer". */
  scope?: AuthScope;
  /** Customer pages: where to come back to after login (sent as ?next=). */
  next?: string;
  /** Shown while the saved login is being read. */
  fallback?: ReactNode;
};

/**
 * Shows its children only to a signed-in visitor; anyone else goes to the login page.
 * The login lives in the browser, so this check runs in the browser. It only keeps people
 * off pages they cannot use: the API checks the token on every call.
 */
export default function RequireAuth({ children, scope = "customer", next, fallback = null }: Props) {
  const status = useRequireAuth(scope, next);

  return status === "in" ? <>{children}</> : <>{fallback}</>;
}
