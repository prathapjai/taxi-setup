// proxy.ts: runs on the server before a private page is rendered. No "signed in" cookie -> login page.
//
// This only decides which page to show. The cookie is a plain marker that anyone could set by hand, so it
// protects no data: the API checks the real token on every call, and RequireAuth / useRequireSession still
// check the saved login in the browser (e.g. when it has expired).
import { NextResponse, type NextRequest } from "next/server";
import { LOGIN_PATHS, RESUME_PARAM, SIGNED_IN_COOKIES } from "@/config/auth";

export function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  if (pathname === LOGIN_PATHS.admin) return NextResponse.next();
  // Without a quote, /book only says "Choose a car first": nothing private.
  if (pathname === "/book" && !searchParams.has("quote")) return NextResponse.next();

  const scope = pathname === "/admin" || pathname.startsWith("/admin/") ? "admin" : "customer";
  if (request.cookies.has(SIGNED_IN_COOKIES[scope])) return NextResponse.next();

  const login = new URL(LOGIN_PATHS[scope], request.url);
  login.searchParams.set("next", pathname + search);
  login.searchParams.set(RESUME_PARAM, "1"); // lets a browser that IS signed in restore the cookie and come back
  return NextResponse.redirect(login);
}

export const config = {
  matcher: [
    {
      // Whole path segments only: /book matches, the public /booking page does not.
      source: "/(customer|payment|pay|book|admin)/:path*",
      // Skip prefetches, or a link prefetched before login could keep its redirect after login.
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
