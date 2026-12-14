import { GOCABXI_API } from "@/config/endpoints";
import { backend } from "@/lib/api/server-client";
import { clearSession, readRefreshToken } from "@/lib/auth/session";
import { handle } from "@/lib/api/relay";

// Logs out: tells the API to forget the refresh token, then removes both cookies.
export async function POST() {
  return handle(async () => {
    const refreshToken = await readRefreshToken();
    if (refreshToken) {
      try {
        await backend(GOCABXI_API.auth.logout, { method: "POST", body: JSON.stringify({ refreshToken }) }, { auth: false });
      } catch {
        /* even if the API cannot be reached, the customer is logged out on this device */
      }
    }
    await clearSession();
    return Response.json({ ok: true });
  });
}
