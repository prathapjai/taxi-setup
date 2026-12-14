// lib/server/session.ts (v2): the login lives in httpOnly cookies, one pair per "scope".
//   customer -> gcx_access / gcx_refresh              (website visitors, OTP login)
//   admin    -> gcx_admin_access / gcx_admin_refresh  (admin panel, password login)
// Two scopes mean a customer login and an admin login can never be mixed up.
// httpOnly = the browser's JavaScript can NOT read or change them.
// SERVER ONLY: never import this file from a "use client" component.
// Used by the /api routes that have not moved to the direct API yet. Auth itself now runs in the browser
// (lib/auth/token-store.ts), so these cookies are no longer set by a login.
import { cookies } from "next/headers";
import { SESSION_COOKIES } from "@/config/auth";
import { pickTokens, type Tokens } from "./tokens";

export { pickTokens, type Tokens };

export type Scope = "customer" | "admin";

const NAMES = SESSION_COOKIES;

// Kept for code written against v1.
export const ACCESS_COOKIE = NAMES.customer.access;
export const REFRESH_COOKIE = NAMES.customer.refresh;

/** Seconds until a JWT expires (read from its "exp" claim), so the cookie dies with the token. */
export function jwtMaxAge(token: string, fallback = 900): number {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1] ?? "", "base64url").toString("utf8"));
    if (typeof payload.exp === "number") {
      const left = Math.floor(payload.exp - Date.now() / 1000) - 30; // 30 s safety margin
      return Math.max(60, left);
    }
  } catch {
    /* not a readable JWT: use the fallback */
  }
  return fallback;
}

const base = () => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production", // https only on the live site
  path: "/",
});

export async function setSession(tokens: Tokens, scope: Scope = "customer") {
  const n = NAMES[scope];
  const store = await cookies();
  store.set(n.access, tokens.access, { ...base(), maxAge: jwtMaxAge(tokens.access) });
  store.set(n.refresh, tokens.refresh, { ...base(), maxAge: n.refreshMaxAge });
}

export async function clearSession(scope: Scope = "customer") {
  const n = NAMES[scope];
  const store = await cookies();
  store.delete(n.access);
  store.delete(n.refresh);
}

/** True when the visitor has logged in (the API still checks the token on every call). */
export async function hasSession(scope: Scope = "customer"): Promise<boolean> {
  const n = NAMES[scope];
  const store = await cookies();
  return Boolean(store.get(n.access)?.value || store.get(n.refresh)?.value);
}

export async function readAccessToken(scope: Scope = "customer"): Promise<string | undefined> {
  return (await cookies()).get(NAMES[scope].access)?.value;
}

export async function readRefreshToken(scope: Scope = "customer"): Promise<string | undefined> {
  return (await cookies()).get(NAMES[scope].refresh)?.value;
}
