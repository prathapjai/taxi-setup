// shared/auth/tokens.ts: reads login tokens from a GoCabxi API answer. Pure code: safe in the browser and on the server.
import { isObj, str } from "@/shared/utils/pick";

export type Tokens = { access: string; refresh: string };

/**
 * Finds the two tokens in the API's login answer.
 * The API docs only say "Access token, refresh token and the user", so several common
 * names are accepted. Once you see the real names, you can shorten this.
 */
export function pickTokens(body: unknown): Tokens | null {
  const places = [body, isObj(body) ? body.data : undefined, isObj(body) ? body.tokens : undefined];
  for (const p of places) {
    if (!isObj(p)) continue;
    const access = str(p.accessToken) ?? str(p.access_token) ?? str(p.token);
    const refresh = str(p.refreshToken) ?? str(p.refresh_token);
    if (access && refresh) return { access, refresh };
  }
  return null;
}


/** The `user` object of a login answer, if there is one. */
export const readUser = (data: unknown): unknown => (isObj(data) && "user" in data ? data.user : null);
