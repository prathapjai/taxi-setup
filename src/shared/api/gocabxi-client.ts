// shared/api/gocabxi-client.ts: the browser's client for the GoCabxi API itself (https://api.gocabxi.com/api/v1).
// Docs: https://api.gocabxi.com/api/docs. Built on native fetch (see send() in client.ts).
//
//   gocabxi.get(GOCABXI_API.auth.me)                                     customer token (default scope)
//   gocabxi.post(GOCABXI_API.auth.requestOtp, body, { scope: "none" })   public call, no token
//   gocabxi.get(path, { scope: "admin" })                                admin token
//
// What it does for every call:
//  1. adds "Authorization: Bearer <access token>" for the call's scope (customer or admin)
//  2. on a 401, renews the tokens ONCE with the refresh token and repeats the call
//  3. if renewal fails, forgets the tokens and (unless redirectOn401: false) opens the login page
import { GOCABXI_API } from "@/shared/endpoints";
import { GOCABXI_API_BASE_URL } from "@/config/env";
import { tokens, type AuthScope } from "@/shared/auth/token-store";
import { pickTokens } from "@/shared/auth/tokens";
import type { ApiRequest } from "@/shared/types/api.types";
import { ApiError } from "./api-error";
import { createApi, goToLogin, send } from "./client";

const BASE = GOCABXI_API_BASE_URL;

// The API accepts each refresh token only once. If several calls get a 401 at the same moment,
// they must share ONE renewal, or the second would send a used token and be logged out.
const renewing = new Map<AuthScope, Promise<string | null>>();

/** Gets a new access token with the refresh token. Returns null (and forgets the tokens) when that is refused. */
export function renewTokens(scope: AuthScope): Promise<string | null> {
  const running = renewing.get(scope);
  if (running) return running;

  const job = (async () => {
    const refreshToken = tokens.get(scope)?.refresh;
    if (!refreshToken) return null;
    try {
      const data = await send<unknown>(BASE, GOCABXI_API.auth.refresh, { method: "POST", body: { refreshToken } });
      const fresh = pickTokens(data);
      if (!fresh) throw new Error("No tokens in the refresh answer");
      tokens.set(scope, fresh);
      return fresh.access;
    } catch {
      tokens.clear(scope);
      return null;
    }
  })().finally(() => renewing.delete(scope));

  renewing.set(scope, job);
  return job;
}

const bearer = (token?: string): Record<string, string> => (token ? { Authorization: `Bearer ${token}` } : {});

export async function gocabxiClient<T = unknown>(path: string, req: ApiRequest = {}): Promise<T> {
  const scope = req.scope ?? "customer";

  // Public call: no token, and a 401 is just an answer (e.g. a wrong OTP), never a redirect.
  if (scope === "none") return send<T>(BASE, path, req);

  const access = tokens.get(scope)?.access;
  try {
    return await send<T>(BASE, path, req, bearer(access));
  } catch (e) {
    if (!(e instanceof ApiError) || e.status !== 401) throw e;

    // The access token has expired (or there was none): renew once and repeat the call.
    const fresh = await renewTokens(scope);
    if (fresh) return send<T>(BASE, path, req, bearer(fresh));

    if (req.redirectOn401 ?? true) goToLogin(scope);
    throw e;
  }
}

/** get / post / put / patch / delete / upload against the GoCabxi API. Same shape as `api` in client.ts. */
export const gocabxi = createApi(gocabxiClient);
