import { GOCABXI_API } from "@/config/endpoints";
import { PATTERNS } from "@/config/validation";
import { backend } from "@/lib/api/server-client";
import { handle, relay, reply, requireSession } from "@/lib/api/relay";

type Ctx = { params: Promise<{ reference: string }> };

// One trip -> GET /api/v1/bookings/{reference}
export async function GET(_req: Request, { params }: Ctx) {
  return handle(async () => {
    const blocked = await requireSession();
    if (blocked) return blocked;

    const { reference } = await params;
    if (!PATTERNS.bookingReference.test(reference)) return reply("That booking reference is not valid.", 400);

    return relay(await backend(GOCABXI_API.bookings.one(reference)));
  });
}
