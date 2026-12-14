import { GOCABXI_API } from "@/config/endpoints";
import { backend } from "@/lib/api/server-client";
import { handle, relay } from "@/lib/api/relay";

// Your site's /api/cities -> GoCabxi API GET /api/v1/cities (public)
export async function GET() {
  return handle(async () => relay(await backend(GOCABXI_API.cities, {}, { auth: false })));
}
