// Google login for the admin — plain OAuth2, no new dependency.
//
// Why not Auth.js (NextAuth v5): this codebase has zero auth dependencies
// and its session is a single cookie (lib/auth.ts). Auth.js would add the
// next-auth package, its route handlers and session tables, and its Edge /
// Workers runtime support under OpenNext is finicky. Google's OAuth2
// code flow is three fetch() calls (authorize redirect, token exchange,
// userinfo) — about 90 lines, all fetch-only, so it runs unchanged in
// the Cloudflare Workers runtime and reuses the existing cookie scheme.
//
// Setup (done once, by hand — never in code): create a Google Cloud OAuth
// client and set GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET as Cloudflare
// secrets. The authorized redirect URI must be exactly:
//   <SITE_URL>/api/auth/google/callback
// i.e. live: https://studio-website.catalinakuowork.workers.dev/api/auth/google/callback
import { getEnv, envVar } from "./db";

export async function googleConfig(): Promise<{ clientId: string; clientSecret: string; siteUrl: string }> {
  const env = await getEnv();
  return {
    clientId: envVar(env, "GOOGLE_CLIENT_ID"),
    clientSecret: envVar(env, "GOOGLE_CLIENT_SECRET"),
    siteUrl: (envVar(env, "SITE_URL") || "http://localhost:3000").replace(/\/$/, ""),
  };
}

export async function isGoogleConfigured(): Promise<boolean> {
  const { clientId, clientSecret } = await googleConfig();
  return !!clientId && !!clientSecret;
}

export async function googleRedirectUri(): Promise<string> {
  const { siteUrl } = await googleConfig();
  return `${siteUrl}/api/auth/google/callback`;
}

export async function googleAuthUrl(state: string): Promise<string | null> {
  const { clientId } = await googleConfig();
  if (!clientId) return null;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: await googleRedirectUri(),
    response_type: "code",
    scope: "openid email profile",
    access_type: "online",
    prompt: "select_account",
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export interface GoogleProfile {
  email: string;
  name: string;
}

// Exchange the callback code for tokens, then read the Google profile.
// Throws on any failure; callers turn that into a login error page.
export async function exchangeCodeForProfile(code: string): Promise<GoogleProfile> {
  const { clientId, clientSecret } = await googleConfig();
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: await googleRedirectUri(),
      grant_type: "authorization_code",
    }).toString(),
  });
  if (!tokenRes.ok) throw new Error(`Google token exchange failed (${tokenRes.status})`);
  const tokens = (await tokenRes.json()) as { access_token?: string };
  if (!tokens.access_token) throw new Error("Google returned no access token");
  const meRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
  });
  if (!meRes.ok) throw new Error(`Google userinfo failed (${meRes.status})`);
  const me = (await meRes.json()) as { email?: string; name?: string };
  if (!me.email) throw new Error("Google returned no email");
  return { email: me.email.toLowerCase(), name: me.name || "" };
}
