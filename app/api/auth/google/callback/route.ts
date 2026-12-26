import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { exchangeCodeForProfile } from "@/lib/google-oauth";
import { getAdminUser } from "@/lib/db";
import { makeGoogleSession, googleSessionMaxAge } from "@/lib/auth";

export const dynamic = "force-dynamic";

// GET /api/auth/google/callback — Google redirects back here with a code.
// Verify the state cookie, exchange the code, then check the email against
// the admin_users allowlist. Not in the table → denied, no session.
// In the table → signed Google session cookie, to the admin.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const loginWith = (error: string) => new URL(`/admin/login?error=${error}`, req.url);
  if (url.searchParams.get("error")) {
    return NextResponse.redirect(loginWith("google-failed"), 303);
  }
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const stateCookie = (await cookies()).get("google_oauth_state")?.value;
  if (!code || !state || !stateCookie || state !== stateCookie) {
    return NextResponse.redirect(loginWith("google-failed"), 303);
  }
  let profile;
  try {
    profile = await exchangeCodeForProfile(code);
  } catch {
    return NextResponse.redirect(loginWith("google-failed"), 303);
  }
  const user = await getAdminUser(profile.email);
  if (!user) {
    return NextResponse.redirect(loginWith("no-access"), 303);
  }
  const res = NextResponse.redirect(new URL("/admin/articles", req.url), 303);
  res.cookies.set("google_oauth_state", "", { httpOnly: true, path: "/", maxAge: 0, sameSite: "lax" });
  res.cookies.set("studio_google", await makeGoogleSession(user.email, user.role), {
    httpOnly: true,
    path: "/",
    maxAge: googleSessionMaxAge(),
    sameSite: "lax",
  });
  return res;
}
