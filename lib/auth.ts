// Admin auth: same scheme as the Hono version — a sha256 session token
// stored in an httpOnly cookie. Credentials come from env (Cloudflare
// Secrets in production, .env locally). Placeholder admin /
// change-me-please — must be changed before any real use.
import { cookies } from "next/headers";
import { getEnv, envVar } from "./db";

async function sha256Hex(s: string): Promise<string> {
  const buf = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function adminCreds(): Promise<{ user: string; pass: string; secret: string }> {
  const env = await getEnv();
  return {
    user: envVar(env, "ADMIN_USER") || "admin",
    pass: envVar(env, "ADMIN_PASSWORD") || "change-me-please",
    secret: envVar(env, "SESSION_SECRET") || "dev-secret-change-me",
  };
}

export async function sessionToken(): Promise<string> {
  const { user, pass, secret } = await adminCreds();
  return sha256Hex(`${user}:${pass}:${secret}`);
}

export async function isAuthed(): Promise<boolean> {
  const c = await cookies();
  const token = c.get("studio_session")?.value;
  if (!token) return false;
  return token === (await sessionToken());
}

export async function requireAuth(): Promise<boolean> {
  return isAuthed();
}
