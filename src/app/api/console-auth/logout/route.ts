import { GOCABXI_API } from "@/config/endpoints";
import { ADMIN_HEADER } from "@/config/auth";
import { backend } from "@/lib/api/server-client";
import { clearSession, readRefreshToken } from "@/lib/auth/session";
import { handle, reply } from "@/lib/api/relay";

// Admin logout: tells the API to forget the refresh token, then removes both admin cookies.
export async function POST(req: Request) {
  return handle(async () => {
    if (req.headers.get(ADMIN_HEADER) !== "1") return reply("Forbidden.", 403);

    const refreshToken = await readRefreshToken("admin");
    if (refreshToken) {
      try {
        await backend(GOCABXI_API.auth.logout, { method: "POST", body: JSON.stringify({ refreshToken }) }, { auth: false });
      } catch {
        /* even if the API cannot be reached, the admin is logged out on this device */
      }
    }
    await clearSession("admin");
    return Response.json({ ok: true });
  });
}
