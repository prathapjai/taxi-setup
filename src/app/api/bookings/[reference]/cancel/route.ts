import { GOCABXI_API } from "@/shared/endpoints";
import { PATTERNS } from "@/config/validation";
import { backend } from "@/shared/api/server/server-client";
import { handle, readBody, relay, reply, requireSession } from "@/shared/api/server/relay";

type Ctx = { params: Promise<{ reference: string }> };

// Cancel a trip -> POST /api/v1/bookings/{reference}/cancel
// The API decides whether it can still be cancelled and what refund applies.
export async function POST(req: Request, { params }: Ctx) {
  return handle(async () => {
    const blocked = await requireSession();
    if (blocked) return blocked;

    const { reference } = await params;
    if (!PATTERNS.bookingReference.test(reference)) return reply("That booking reference is not valid.", 400);

    const body = await readBody(req);
    const reason = typeof body?.reason === "string" ? body.reason.trim().slice(0, 200) : "";

    return relay(
      await backend(GOCABXI_API.bookings.cancel(reference), {
        method: "POST",
        body: JSON.stringify(reason ? { reason } : {}),
      }),
    );
  });
}
