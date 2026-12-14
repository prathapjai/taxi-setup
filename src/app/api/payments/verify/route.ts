import { GOCABXI_API } from "@/shared/endpoints";
import { backend } from "@/shared/api/server/server-client";
import { handle, readBody, relay, reply, requireSession } from "@/shared/api/server/relay";

// After Razorpay says "paid", the API checks the signature -> POST /api/v1/payments/verify
// Only the API can say a payment is real. The browser's word is never enough.
export async function POST(req: Request) {
  return handle(async () => {
    const blocked = await requireSession();
    if (blocked) return blocked;

    const body = await readBody(req);
    const razorpayOrderId = typeof body?.razorpayOrderId === "string" ? body.razorpayOrderId : "";
    const razorpayPaymentId = typeof body?.razorpayPaymentId === "string" ? body.razorpayPaymentId : "";
    const razorpaySignature = typeof body?.razorpaySignature === "string" ? body.razorpaySignature : "";
    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return reply("Payment details are incomplete.", 400);
    }

    return relay(
      await backend(GOCABXI_API.payments.verify, {
        method: "POST",
        body: JSON.stringify({ razorpayOrderId, razorpayPaymentId, razorpaySignature }),
      }),
    );
  });
}
