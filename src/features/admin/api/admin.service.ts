// BROWSER service for the admin panel. Every call goes through the admin proxy (scope "admin"),
// which only forwards the paths listed in server/allowlist.ts.
import { ADMIN_HEADER } from "@/config/auth";
import { api } from "@/lib/api/client";
import type { QueryParams } from "@/types/api.types";
import { API_ROUTES } from "@/config/endpoints";

export const adminGet = (path: string, query?: QueryParams, signal?: AbortSignal) =>
  api.get<unknown>(path, { scope: "admin", query, signal });

export const adminPost = (path: string, body?: unknown) => api.post<unknown>(path, body ?? {}, { scope: "admin" });

export const adminPatch = (path: string, body: unknown) => api.patch<unknown>(path, body, { scope: "admin" });

/** Login is the one admin call that is not behind the proxy and must not redirect on 401. */
export const adminLogin = (identifier: string, password: string) =>
  api.post<unknown>(API_ROUTES.admin.login, { identifier, password }, { scope: "none" });

/** Ends the admin session (clears the admin cookies on the server). Never throws: the panel goes to the login page either way. */
export const adminLogout = () =>
  api.post<unknown>(API_ROUTES.admin.logout, undefined, { scope: "none", headers: { [ADMIN_HEADER]: "1" } }).catch(() => null);
