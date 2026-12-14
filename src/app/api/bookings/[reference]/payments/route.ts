import { GOCABXI_API } from "@/shared/endpoints";
import { PATTERNS } from "@/config/validation";
import { backend } from "@/shared/api/server/server-client";
import { handle, relay, reply, requireSession } from "@/shared/api/server/relay";

type Ctx = { params: Promise<{ reference: string }> };

// Start a payment (the API creates the Razorpay order) -> POST /api/v1/bookings/{reference}/payments
export async function POST(_req: Request, { params }: Ctx) {
  return handle(async () => {
    const blocked = await requireSession();
    if (blocked) return blocked;

    const { reference } = await params;
    if (!PATTERNS.bookingReference.test(reference)) return reply("That booking reference is not valid.", 400);

    return relay(await backend(GOCABXI_API.bookings.payments(reference), { method: "POST" }));
  });
}

// Payments made for this booking -> GET /api/v1/bookings/{reference}/payments
export async function GET(_req: Request, { params }: Ctx) {
  return handle(async () => {
    const blocked = await requireSession();
    if (blocked) return blocked;

    const { reference } = await params;
    if (!PATTERNS.bookingReference.test(reference)) return reply("That booking reference is not valid.", 400);

    return relay(await backend(GOCABXI_API.bookings.payments(reference)));
  });
}
