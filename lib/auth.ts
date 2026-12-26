// Admin auth: Gmail (Google) login only.
//
// The admin signs in with a Google account (plain OAuth2, no new
// dependency — see lib/google-oauth.ts). After Google login the email
// must be in the admin_users allowlist (D1 table, managed at
// /admin/users). The Google session is an HMAC-signed cookie
// (email + role + expiry, key = SESSION_SECRET); the allowlist is
// re-checked on every request, so removing a user revokes them
// immediately. Roles: owner (manage users), admin, editor.
//
// The old username/password login (env ADMIN_USER / ADMIN_PASSWORD,
// sha256 session cookie `studio_session`) was removed 2026-12-26 after
// Kuo confirmed her Gmail login works — only allowlisted Gmails can
// enter the admin now. The Cloudflare secrets ADMIN_USER /
// ADMIN_PASSWORD are no longer read and can be deleted.
import { cookies } from "next/headers";
import { getEnv, envVar, getAdminUser, type AdminRole } from "./db";

// SESSION_SECRET signs the Google session cookie. It is the only admin
// secret the app still reads.
export async function sessionSecret(): Promise<string> {
  const env = await getEnv();
  return envVar(env, "SESSION_SECRET") || "dev-secret-change-me";
}

export interface AdminSession {
  method: "google";
  email?: string;
  role?: AdminRole;
}

const GOOGLE_COOKIE = "studio_google";
const SESSION_MAX_AGE = 60 * 60 * 8; // 8h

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
  const secret = await sessionSecret();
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
  const secret = await sessionSecret();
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

// Owner: a Google login whose allowlist role is owner. Only owners may
// open /admin/users.
export async function isOwner(): Promise<boolean> {
  const s = await getAdminSession();
  return !!s && s.role === "owner";
}
