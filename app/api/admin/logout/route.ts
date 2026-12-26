import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// POST /api/admin/logout — delete the Google session cookie, back to the login page.
export async function POST(req: Request) {
  const res = NextResponse.redirect(new URL("/admin/login", req.url), 303);
  res.cookies.set("studio_google", "", { httpOnly: true, path: "/", maxAge: 0, sameSite: "lax" });
  return res;
}
