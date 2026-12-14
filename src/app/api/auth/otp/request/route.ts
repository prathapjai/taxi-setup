import { backend } from "@/lib/api/server-client";
import { MOBILE, handle, readBody, relay, reply } from "@/lib/api/relay";

// Sends a real SMS code. Your site's /api/auth/otp/request -> POST /api/v1/auth/otp/request
export async function POST(req: Request) {
  return handle(async () => {
    const body = await readBody(req);
    const mobile = typeof body?.mobile === "string" ? body.mobile.replace(/\s/g, "") : "";

    // The API needs the country code, e.g. +919876543210
    if (!MOBILE.test(mobile)) return reply("Enter a mobile number with country code, e.g. +919876543210.", 400);

    const res = await backend("/auth/otp/request", { method: "POST", body: JSON.stringify({ mobile }) }, { auth: false });
    return relay(res);
  });
}
