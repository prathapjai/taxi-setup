// shared/api/server/server-client.ts: the ONE function that talks to the GoCabxi API.
// SERVER ONLY. It adds the login token and renews it when it has expired.
// `scope` picks which login to use: the customer's or the admin's.
import { cookies } from "next/headers";
import { SESSION_COOKIES } from "@/config/auth";
import { GOCABXI_API } from "@/shared/endpoints";
import { clearSession, pickTokens, setSession, type Scope } from "@/shared/auth/session";

type Options = {
  /** false for public calls (login, cities, quotes): no token is sent and no refresh is tried. */
  auth?: boolean;
  /** which login to use. Default: "customer". */
  scope?: Scope;
};


// The API uses each refresh token once. If two requests try to renew at the same moment,
// they must share ONE renewal, or the second would use an already-used token and log the user out.
const renewing = new Map<string, Promise<string | null>>();

function send(base: string, path: string, init: RequestInit, token?: string) {
  const headers: Record<string, string> = { ...(init.headers as Record<string, string> | undefined) };
  // A string body is JSON. FormData (a file upload) gets its multipart header and boundary from fetch itself.
  if (typeof init.body === "string" && !headers["Content-Type"]) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  return fetch(`${base}/api/v1${path}`, { ...init, headers, cache: "no-store" });
}

function apiBase() {
  const base = process.env.GOCABXI_API_URL;
  if (!base) throw new Error("GOCABXI_API_URL is not set in .env.local");
  return base;
}

/** One call with a token you already hold (used right after login, before the cookie is readable). */
export function callWithToken(path: string, token: string, init: RequestInit = {}) {
  return send(apiBase(), path, init, token);
}

async function renew(base: string, scope: Scope, refreshToken: string): Promise<string | null> {
  const id = `${scope}:${refreshToken}`;
  const existing = renewing.get(id);
  if (existing) return existing;

  const job = (async () => {
    const res = await send(base, GOCABXI_API.auth.refresh, {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    });
    const data = await res.json().catch(() => null);
    const tokens = res.ok ? pickTokens(data) : null;

    if (!tokens) {
      try {
        await clearSession(scope); // renewal refused: the user must log in again
      } catch {
        /* cookies cannot be changed inside a server component; the next route call will clear them */
      }
      return null;
    }
    try {
      await setSession(tokens, scope);
    } catch {
      /* same limit: this request still uses the new token, a route call will store it */
    }
    return tokens.access;
  })().finally(() => renewing.delete(id));

  renewing.set(id, job);
  return job;
}

export async function backend(path: string, init: RequestInit = {}, options: Options = {}): Promise<Response> {
  const base = apiBase();
  if (options.auth === false) return send(base, path, init);

  const scope: Scope = options.scope ?? "customer";
  const names = SESSION_COOKIES[scope];
  const store = await cookies();
  let access = store.get(names.access)?.value;
  const refresh = store.get(names.refresh)?.value;

  // The access cookie expires first. If only the refresh cookie is left, renew before calling.
  if (!access && refresh) access = (await renew(base, scope, refresh)) ?? undefined;

  let res = await send(base, path, init, access);

  if (res.status === 401 && refresh && access) {
    const fresh = await renew(base, scope, refresh);
    if (fresh) res = await send(base, path, init, fresh);
  }
  return res;
}
