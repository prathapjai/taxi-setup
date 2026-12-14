// lib/server/session.ts (v2): the login lives in httpOnly cookies, one pair per "scope".
//   customer -> gcx_access / gcx_refresh              (website visitors, OTP login)
//   admin    -> gcx_admin_access / gcx_admin_refresh  (admin panel, password login)
// Two scopes mean a customer login and an admin login can never be mixed up.
// httpOnly = the browser's JavaScript can NOT read or change them.
// SERVER ONLY: never import this file from a "use client" component.
import { cookies } from "next/headers";

export type Scope = "customer" | "admin";

const NAMES = {
  customer: { access: "gcx_access", refresh: "gcx_refresh", refreshMaxAge: 60 * 60 * 24 * 30 },
  admin: { access: "gcx_admin_access", refresh: "gcx_admin_refresh", refreshMaxAge: 60 * 60 * 24 * 7 },
} as const;

// Kept for code written against v1.
export const ACCESS_COOKIE = NAMES.customer.access;
export const REFRESH_COOKIE = NAMES.customer.refresh;

export type Tokens = { access: string; refresh: string };

type Json = Record<string, unknown>;
const isObj = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);
const text = (v: unknown) => (typeof v === "string" && v.length > 0 ? v : null);

/**
 * Finds the two tokens in the API's login answer.
 * The API docs only say "Access token, refresh token and the user", so several common
 * names are accepted. Once you see the real names, you can shorten this.
 */
export function pickTokens(body: unknown): Tokens | null {
  const places = [body, isObj(body) ? body.data : undefined, isObj(body) ? body.tokens : undefined];
  for (const p of places) {
    if (!isObj(p)) continue;
    const access = text(p.accessToken) ?? text(p.access_token) ?? text(p.token);
    const refresh = text(p.refreshToken) ?? text(p.refresh_token);
    if (access && refresh) return { access, refresh };
  }
  return null;
}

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
