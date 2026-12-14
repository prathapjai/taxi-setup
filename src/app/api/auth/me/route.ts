import { GOCABXI_API } from "@/config/endpoints";
import { backend } from "@/lib/api/server-client";
import { handle, relay, requireSession } from "@/lib/api/relay";

// Who is logged in? -> GET /api/v1/auth/me
export async function GET() {
  return handle(async () => {
    const blocked = await requireSession();
    if (blocked) return blocked;
    return relay(await backend(GOCABXI_API.auth.me));
  });
}
