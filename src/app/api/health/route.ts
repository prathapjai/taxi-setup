import { GOCABXI_API } from "@/shared/endpoints";
import { backend } from "@/shared/api/server/server-client";
import { handle } from "@/shared/api/server/relay";

// Test: open /api/health. You should see {"ok":true}
export async function GET() {
  return handle(async () => {
    const res = await backend(GOCABXI_API.health, {}, { auth: false });
    return Response.json({ ok: res.ok }, { status: res.ok ? 200 : 502 });
  });
}
