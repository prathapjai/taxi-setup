// shared/auth/end-session.ts: signs out of the GoCabxi API on this device.
import { GOCABXI_API } from "@/shared/endpoints";
import { gocabxi } from "@/shared/api/gocabxi-client";
import { tokens, type AuthScope } from "./token-store";

/**
 * Tells the API to forget the refresh token, then forgets both tokens here.
 * Never throws: even if the API cannot be reached, the person is signed out on this device.
 */
export async function endSession(scope: AuthScope): Promise<void> {
  const refreshToken = tokens.get(scope)?.refresh;
  tokens.clear(scope);
  if (!refreshToken) return;
  await gocabxi.post(GOCABXI_API.auth.logout, { refreshToken }, { scope: "none" }).catch(() => null);
}
