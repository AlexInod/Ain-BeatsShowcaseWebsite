import { NextResponse, type NextRequest } from "next/server";
import { ALL, getPacks } from "@/content/beats";

// Pack pages are built ahead of time and start streaming before the page can tell that a pack does
// not exist, so a wrong address like /beats/foo would answer 200. Proxy runs first: an unknown pack
// is sent to the not-found page, which answers with a real 404.
const KNOWN = new Set([
  ...getPacks("beat").map((p) => `/beats/${p.slug}`),
  ...getPacks("loop").map((p) => `/loops/${p.slug}`),
  ...(getPacks("beat").length > 0 ? [`/beats/${ALL}`] : []),
  ...(getPacks("loop").length > 0 ? [`/loops/${ALL}`] : []),
]);

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname.replace(/\/$/, "");
  // Audio files live under the same addresses (/beats/<file>.mp3); anything with an extension is a
  // file, not a pack, and goes through untouched.
  if (/\.[a-z0-9]+$/i.test(path)) return NextResponse.next();
  if (KNOWN.has(path)) return NextResponse.next();
  // Any address with no page of its own shows the not-found page with a 404.
  return NextResponse.rewrite(new URL("/not-found-page", request.url));
}

export const config = {
  matcher: ["/beats/:slug", "/loops/:slug"],
};
