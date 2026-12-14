import { backend } from "@/lib/api/server-client";
import { REFERENCE, handle, relay, reply, requireSession } from "@/lib/api/relay";

type Ctx = { params: Promise<{ reference: string }> };

// Start a payment (the API creates the Razorpay order) -> POST /api/v1/bookings/{reference}/payments
export async function POST(_req: Request, { params }: Ctx) {
  return handle(async () => {
    const blocked = await requireSession();
    if (blocked) return blocked;

    const { reference } = await params;
    if (!REFERENCE.test(reference)) return reply("That booking reference is not valid.", 400);

    return relay(await backend(`/bookings/${encodeURIComponent(reference)}/payments`, { method: "POST" }));
  });
}

// Payments made for this booking -> GET /api/v1/bookings/{reference}/payments
export async function GET(_req: Request, { params }: Ctx) {
  return handle(async () => {
    const blocked = await requireSession();
    if (blocked) return blocked;

    const { reference } = await params;
    if (!REFERENCE.test(reference)) return reply("That booking reference is not valid.", 400);

    return relay(await backend(`/bookings/${encodeURIComponent(reference)}/payments`));
  });
}
