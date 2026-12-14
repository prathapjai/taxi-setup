import { backend } from "@/lib/api/server-client";
import { handle } from "@/lib/api/relay";

// Test: open /api/health. You should see {"ok":true}
export async function GET() {
  return handle(async () => {
    const res = await backend("/health", {}, { auth: false });
    return Response.json({ ok: res.ok }, { status: res.ok ? 200 : 502 });
  });
}
