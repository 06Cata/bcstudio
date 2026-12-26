// Admin auth: two ways in, one session check.
//
// 1. Username/password (legacy fallback) — a sha256 session token stored in
//    an httpOnly cookie. Credentials come from env (Cloudflare Secrets in
//    production, .env locally). Placeholder admin / change-me-please —
//    must be changed before any real use. A password session counts as
//    owner-equivalent (it is the site owner's master credential).
// 2. Gmail (Google) — plain OAuth2, no new dependency (see lib/google-oauth.ts).
//    After Google login the email must be in the admin_users allowlist
//    (D1 table, managed at /admin/users). The Google session is an
//    HMAC-signed cookie (email + role + expiry, key = SESSION_SECRET);
//    the allowlist is re-checked on every request, so removing a user
//    revokes them immediately. Roles: owner (manage users), admin, editor.
import { cookies } from "next/headers";
import { getEnv, envVar, getAdminUser, type AdminRole } from "./db";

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

export interface AdminSession {
  method: "password" | "google";
  email?: string;
  role?: AdminRole;
}

const GOOGLE_COOKIE = "studio_google";
const SESSION_MAX_AGE = 60 * 60 * 8; // 8h, same as the password session

function b64urlEncode(s: string): string {
  return Buffer.from(s, "utf-8").toString("base64url");
}

function b64urlDecode(s: string): string {
  return Buffer.from(s, "base64url").toString("utf-8");
}

async function hmacHex(key: string, data: string): Promise<string> {
  const cryptoKey = await globalThis.crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await globalThis.crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(data));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Build a signed Google session cookie value for an allowlisted user.
export async function makeGoogleSession(email: string, role: AdminRole): Promise<string> {
  const { secret } = await adminCreds();
  const payload = b64urlEncode(
    JSON.stringify({ email: email.toLowerCase(), role, exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE })
  );
  const sig = await hmacHex(secret, payload);
  return `${payload}.${sig}`;
}

// Verify a Google session cookie: signature + expiry + still in allowlist
// (role is read fresh from the table, so role changes apply immediately).
export async function readGoogleSession(): Promise<{ email: string; role: AdminRole } | null> {
  const c = await cookies();
  const raw = c.get(GOOGLE_COOKIE)?.value;
  if (!raw) return null;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig) return null;
  const { secret } = await adminCreds();
  if (sig !== (await hmacHex(secret, payload))) return null;
  let data: { email?: string; role?: AdminRole; exp?: number };
  try {
    data = JSON.parse(b64urlDecode(payload));
  } catch {
    return null;
  }
  if (!data.email || !data.role || !data.exp || data.exp < Math.floor(Date.now() / 1000)) return null;
  const user = await getAdminUser(data.email);
  if (!user) return null; // removed from the allowlist since login
  return { email: user.email, role: user.role };
}

export function googleSessionMaxAge(): number {
  return SESSION_MAX_AGE;
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const c = await cookies();
  if (c.get("studio_session")?.value === (await sessionToken())) {
    return { method: "password", role: "owner" };
  }
  const g = await readGoogleSession();
  if (g) return { method: "google", email: g.email, role: g.role };
  return null;
}

export async function isAuthed(): Promise<boolean> {
  return (await getAdminSession()) !== null;
}

export async function requireAuth(): Promise<boolean> {
  return isAuthed();
}

// Owner-equivalent: the password login, or a Google login whose allowlist
// role is owner. Only owners may open /admin/users.
export async function isOwner(): Promise<boolean> {
  const s = await getAdminSession();
  return !!s && s.role === "owner";
}
