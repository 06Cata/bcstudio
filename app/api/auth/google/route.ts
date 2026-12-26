import { NextResponse } from "next/server";
import { googleAuthUrl } from "@/lib/google-oauth";

export const dynamic = "force-dynamic";

// GET /api/auth/google — start Google login: random state in a short-lived
// httpOnly cookie (CSRF check on callback), then redirect to Google.
export async function GET(req: Request) {
  const state = globalThis.crypto.randomUUID();
  const url = await googleAuthUrl(state);
  if (!url) {
    return NextResponse.redirect(new URL("/admin/login?error=google-not-configured", req.url), 303);
  }
  const res = NextResponse.redirect(url, 302);
  res.cookies.set("google_oauth_state", state, {
    httpOnly: true,
    path: "/",
    maxAge: 60 * 10,
    sameSite: "lax",
  });
  return res;
}
