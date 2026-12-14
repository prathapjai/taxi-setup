import { backend } from "@/lib/api/server-client";
import { REFERENCE, handle, relay, reply, requireSession } from "@/lib/api/relay";

type Ctx = { params: Promise<{ reference: string }> };

// One trip -> GET /api/v1/bookings/{reference}
export async function GET(_req: Request, { params }: Ctx) {
  return handle(async () => {
    const blocked = await requireSession();
    if (blocked) return blocked;

    const { reference } = await params;
    if (!REFERENCE.test(reference)) return reply("That booking reference is not valid.", 400);

    return relay(await backend(`/bookings/${encodeURIComponent(reference)}`));
  });
}
