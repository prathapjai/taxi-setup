import { GOCABXI_API } from "@/shared/endpoints";
import { backend } from "@/shared/api/server/server-client";
import { handle, readBody, relay, reply } from "@/shared/api/server/relay";

// Your site's /api/quotes -> GoCabxi API POST /api/v1/quotes (public)
export async function POST(req: Request) {
  return handle(async () => {
    const body = await readBody(req);
    if (!body) return reply("Invalid request.", 400);

    const res = await backend(GOCABXI_API.quotes.create, { method: "POST", body: JSON.stringify(body) }, { auth: false });
    return relay(res);
  });
}
