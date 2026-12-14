import { GOCABXI_API } from "@/shared/endpoints";
import { TRIP_FILTERS } from "@/config/statuses";
import { backend } from "@/shared/api/server/server-client";
import { handle, readBody, relay, reply, requireSession } from "@/shared/api/server/relay";


// My trips -> GET /api/v1/bookings?filter=upcoming|completed|cancelled
export async function GET(req: Request) {
  return handle(async () => {
    const blocked = await requireSession();
    if (blocked) return blocked;

    const filter = new URL(req.url).searchParams.get("filter");
    const query = filter && (TRIP_FILTERS as readonly string[]).includes(filter) ? `?filter=${filter}` : "";
    return relay(await backend(`${GOCABXI_API.bookings.list}${query}`));
  });
}

const TEXT_FIELDS = ["passengerName", "passengerMobile", "passengerEmail", "specialNotes"] as const;

// Create a booking from a quote -> POST /api/v1/bookings
// The reference, the fare and the status are decided by the SERVER, never by the browser.
export async function POST(req: Request) {
  return handle(async () => {
    const blocked = await requireSession();
    if (blocked) return blocked;

    const body = await readBody(req);
    const quoteId = typeof body?.quoteId === "string" ? body.quoteId : "";
    const vehicleCategoryId = typeof body?.vehicleCategoryId === "string" ? body.vehicleCategoryId : "";
    if (!body || !quoteId || !vehicleCategoryId) return reply("Choose a car before booking.", 400);

    // Only these fields are passed on; anything else the browser sends is ignored.
    const payload: Record<string, string> = { quoteId, vehicleCategoryId };
    for (const key of TEXT_FIELDS) {
      const v = body[key];
      if (typeof v === "string" && v.trim()) payload[key] = v.trim().slice(0, 300);
    }

    // The browser sends one unique key per booking click; a retry then returns the SAME booking.
    const key = req.headers.get("idempotency-key");
    const headers: Record<string, string> = key ? { "Idempotency-Key": key.slice(0, 100) } : {};

    return relay(await backend(GOCABXI_API.bookings.create, { method: "POST", body: JSON.stringify(payload), headers }));
  });
}
