import { GOCABXI_API } from "@/config/endpoints";
import { PATTERNS } from "@/config/validation";
import { backend } from "@/lib/api/server-client";
import { setSession, pickTokens } from "@/lib/auth/session";
import { GENERIC, handle, readBody, relay, reply, shape } from "@/lib/api/relay";

const isDev = process.env.NODE_ENV !== "production";

// Checks the SMS code and LOGS THE CUSTOMER IN.
// The tokens go into httpOnly cookies. The browser only receives the user's details.
export async function POST(req: Request) {
  return handle(async () => {
    const body = await readBody(req);
    const mobile = typeof body?.mobile === "string" ? body.mobile.replace(/\s/g, "") : "";
    const code = typeof body?.code === "string" ? body.code.trim() : "";
    const fullName = typeof body?.fullName === "string" ? body.fullName.trim().slice(0, 80) : "";

    if (!PATTERNS.mobileIntl.test(mobile) || !PATTERNS.otpCode.test(code)) {
      return reply("Enter a valid mobile number and the code you received.", 400);
    }

    const payload: Record<string, string> = { mobile, code };
    if (fullName) payload.fullName = fullName; // only used for a brand-new customer

    const res = await backend(GOCABXI_API.auth.verifyOtp, { method: "POST", body: JSON.stringify(payload) }, { auth: false });
    const data: unknown = await res.json().catch(() => null);
    if (!res.ok) return relay(res, data);

    const tokens = pickTokens(data);
    if (!tokens) {
      // The API said OK but the token names are not the ones we expect.
      console.error("[api] otp/verify: token fields not recognised. Shape:", JSON.stringify(shape(data)));
      return Response.json(
        { message: isDev ? "Logged in, but token names differ. See `debug`." : GENERIC, ...(isDev ? { debug: shape(data) } : {}) },
        { status: 502 },
      );
    }

    await setSession(tokens);

    const user = typeof data === "object" && data !== null && "user" in data ? (data as { user: unknown }).user : null;
    // In development the answer also shows the SHAPE of the API's reply (names and types, never values).
    return Response.json({ ok: true, user, ...(isDev ? { debug: shape(data) } : {}) });
  });
}
