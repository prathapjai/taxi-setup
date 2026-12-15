import { ADMIN_HEADER } from "@/config/auth";
import { backend } from "@/shared/api/server/server-client";
import { handle, readBody, relay, reply, requireSession } from "@/shared/api/server/relay";
import { isAllowed, safeQuery } from "@/features/admin/server/allowlist";

// The admin panel's ONE door to the API.
//   browser:  /api/console/admin/cities       ->   API: /api/v1/admin/cities
// Checks, in order: admin is logged in -> the call is on the allowlist ->
// changes carry the ADMIN_HEADER (config/auth.ts) (a cross-site page cannot add it) -> body is JSON.
type Ctx = { params: Promise<{ path: string[] }> };

async function run(req: Request, ctx: Ctx): Promise<Response> {
  return handle(async () => {
    const blocked = await requireSession("admin");
    if (blocked) return blocked;

    const { path } = await ctx.params;
    const joined = path.join("/");
    const method = req.method;

    if (!isAllowed(method, joined)) return reply("Not found.", 404);

    const init: RequestInit = { method };
    if (method !== "GET") {
      if (req.headers.get(ADMIN_HEADER) !== "1") return reply("Forbidden.", 403);
      const body = await readBody(req);
      if (!body) return reply("Invalid request.", 400);
      init.body = JSON.stringify(body);
    }

    const query = method === "GET" ? safeQuery(new URL(req.url).searchParams) : "";
    return relay(await backend(`/${joined}${query}`, init, { scope: "admin" }));
  });
}

export const GET = run;
export const POST = run;
export const PATCH = run;
