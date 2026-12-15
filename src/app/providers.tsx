"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { useEffect, type ReactNode } from "react";
import { getQueryClient } from "@/shared/api/query-client";
import { watchLoginCookies } from "@/shared/auth/login-cookie";

/**
 * Gives every client component access to TanStack Query (one client per browser tab) and keeps the
 * "signed in" cookies that src/proxy.ts reads up to date.
 */
export default function Providers({ children }: { children: ReactNode }) {
  useEffect(() => watchLoginCookies(), []);

  return <QueryClientProvider client={getQueryClient()}>{children}</QueryClientProvider>;
}
