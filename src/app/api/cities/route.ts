import { GOCABXI_API } from "@/shared/endpoints";
import { backend } from "@/shared/api/server/server-client";
import { handle, relay } from "@/shared/api/server/relay";

// Your site's /api/cities -> GoCabxi API GET /api/v1/cities (public)
export async function GET() {
  return handle(async () => relay(await backend(GOCABXI_API.cities, {}, { auth: false })));
}
