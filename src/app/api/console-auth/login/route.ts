import { GOCABXI_API } from "@/config/endpoints";
import { backend, callWithToken } from "@/lib/api/server-client";
import { clearSession, pickTokens, setSession } from "@/lib/auth/session";
import { GENERIC, handle, readBody, relay, reply, shape } from "@/lib/api/relay";

const isDev = process.env.NODE_ENV !== "production";

// Admin login with email or mobile + password -> POST /api/v1/auth/login
// The tokens go into the ADMIN httpOnly cookies. The browser only receives the user's details.
export async function POST(req: Request) {
  return handle(async () => {
    const body = await readBody(req);
    const identifier = typeof body?.identifier === "string" ? body.identifier.trim().slice(0, 120) : "";
    const password = typeof body?.password === "string" ? body.password.slice(0, 200) : "";
    if (!identifier || !password) return reply("Enter your email or mobile and your password.", 400);

    const res = await backend(GOCABXI_API.auth.login, { method: "POST", body: JSON.stringify({ identifier, password }) }, { auth: false });
    const data: unknown = await res.json().catch(() => null);
    if (!res.ok) return relay(res, data); // 401 invalid credentials, 429 too many attempts

    const tokens = pickTokens(data);
    if (!tokens) {
      console.error("[api] auth/login: token fields not recognised. Shape:", JSON.stringify(shape(data)));
      return Response.json(
        { message: isDev ? "Logged in, but token names differ. See `debug`." : GENERIC, ...(isDev ? { debug: shape(data) } : {}) },
        { status: 502 },
      );
    }

    // Ask the API itself whether this account may use admin calls. We do not guess from role names.
    const check = await callWithToken(GOCABXI_API.admin.settings, tokens.access);
    if (check.status === 401 || check.status === 403) {
      await clearSession("admin");
      return reply("This account does not have admin access.", 403);
    }
    if (!check.ok) return reply(GENERIC, 502);

    await setSession(tokens, "admin");
    const user = typeof data === "object" && data !== null && "user" in data ? (data as { user: unknown }).user : null;
    return Response.json({ ok: true, user, ...(isDev ? { debug: shape(data) } : {}) });
  });
}
