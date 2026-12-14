// BROWSER service for the admin panel. Every call goes through apiClient with scope "admin".
import { ADMIN_HEADER } from "@/config/app.config";
import { apiClient } from "@/lib/api/client";
import type { QueryParams } from "@/types/api.types";

export const adminGet = (path: string, query?: QueryParams, signal?: AbortSignal) =>
  apiClient(path, { scope: "admin", query, signal });

export const adminPost = (path: string, body?: unknown) => apiClient(path, { scope: "admin", method: "POST", body: body ?? {} });

export const adminPatch = (path: string, body: unknown) => apiClient(path, { scope: "admin", method: "PATCH", body });

/** Login is the one admin call that is not behind the proxy and must not redirect on 401. */
export const adminLogin = (identifier: string, password: string) =>
  apiClient("console-auth/login", { scope: "none", method: "POST", body: { identifier, password } });

/** Ends the admin session (clears the admin cookies on the server). Never throws: the panel goes to the login page either way. */
export const adminLogout = () =>
  apiClient("console-auth/logout", { scope: "none", method: "POST", headers: { [ADMIN_HEADER]: "1" } }).catch(() => null);
