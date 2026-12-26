import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// The Hono version 404s on trailing-slash list paths (e.g. /es/articles/).
// Redirect any non-root trailing-slash URL to its no-slash version instead.
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.length > 1 && pathname.endsWith("/")) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.replace(/\/+$/, "");
    return NextResponse.redirect(url, 308);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api).*)"],
};
