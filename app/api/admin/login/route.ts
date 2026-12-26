import { NextResponse } from "next/server";
import { adminCreds, sessionToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

// POST /api/admin/login — compare credentials, set the session cookie, redirect.
// Wrong password returns a 401 HTML page with an error and a retry link.
export async function POST(req: Request) {
  const fd = await req.formData().catch(() => null);
  const username = String(fd?.get("username") || "");
  const password = String(fd?.get("password") || "");
  const creds = await adminCreds();
  if (username === creds.user && password === creds.pass) {
    const res = NextResponse.redirect(new URL("/admin/articles", req.url), 303);
    res.cookies.set("studio_session", await sessionToken(), {
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 8,
      sameSite: "lax",
    });
    return res;
  }
  const html = `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>登入 — Admin</title><style>body{font-family:sans-serif;margin:40px;color:#111}h1{font-size:32px}.err{color:#C8371F;font-weight:800}a{color:#111}</style></head><body><h1>ADMIN LOGIN</h1><p class="err">帳號或密碼錯誤。</p><p><a href="/admin/login">再試一次</a></p></body></html>`;
  return new Response(html, { status: 401, headers: { "Content-Type": "text/html; charset=utf-8" } });
}
