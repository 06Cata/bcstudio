// Data layer: Cloudflare D1 on Workers (via OpenNext getCloudflareContext),
// local JSON file (data/db.json) in dev when no D1 binding is present.
//
// Lessons from the Hono version — do NOT repeat them:
// - Schema is UNIQUE(slug, lang) for articles/products (NOT slug-only).
// - NO schema repair / seed work on every request. ensureSetup() does ONE
//   cheap probe (SELECT COUNT(*) FROM articles); the full DDL + seed runs
//   only when the probe fails (tables missing) or the tables are empty
//   (fresh DB). A module-level flag makes a warm isolate skip even that.
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { cache } from "react";
import { seedArticles, seedProducts } from "./data/seed";
import { seedPages } from "./data/content";
import { siteConfig as cfg } from "./data/site";
import { coverFor, heroImage } from "./images";

export const LANGS = ["zh", "en", "es", "vi"] as const;
export type Lang = (typeof LANGS)[number];
export type Kind = "articles" | "products" | "pages";

export interface Item {
  id?: number;
  slug: string;
  lang: string;
  title: string;
  content: string;
  excerpt: string;
  status: string;
  parent_slug?: string;
  sort_order?: number;
  price_label?: string;
  contact_label?: string;
  meta_title?: string;
  meta_description?: string;
  keywords_short?: string;
  keywords_long?: string;
  og_title?: string;
  og_description?: string;
  og_image?: string;
  canonical_url?: string;
  noindex?: number | boolean;
  cover_image?: string;
  cover_alt?: string;
  created_at?: string;
  updated_at?: string;
  [k: string]: any;
}

export interface Inquiry {
  id?: number;
  name: string;
  company: string;
  email: string;
  phone: string;
  line: string;
  services: string;
  budget: string;
  timeline: string;
  message: string;
  attachment_name: string;
  status: string;
  created_at?: string;
}

// Admin allowlist: only Gmail addresses in this table may log in to the
// admin with Google. Roles: owner (manage users + everything), admin
// (content + users page is owner-only, so admin == content for now),
// editor (content only). The users page itself enforces owner-only.
export type AdminRole = "owner" | "admin" | "editor";
export const ADMIN_ROLES: AdminRole[] = ["owner", "admin", "editor"];

export interface AdminUser {
  id?: number;
  email: string;
  name: string;
  role: AdminRole;
  created_at?: string;
}

// First owner, seeded when the table is created empty. Kuo's work Gmail —
// the Cloudflare/GitHub account owner. A future owner (template buyer)
// is added to this table by an existing owner from /admin/users; the
// seed only fires while the table is empty.
export const OWNER_SEED: AdminUser = {
  email: "catalinakuowork@gmail.com",
  name: "Kuo",
  role: "owner",
};

const FIELDS = ["slug", "lang", "title", "content", "excerpt", "status", "meta_title", "meta_description", "keywords_short", "keywords_long", "og_title", "og_description", "og_image", "canonical_url", "noindex", "cover_image", "cover_alt"];
const PRODUCT_FIELDS = [...FIELDS, "price_label", "contact_label"];
const PAGE_FIELDS = ["slug", "lang", "title", "content", "excerpt", "status", "parent_slug", "sort_order", "meta_title", "meta_description", "keywords_short", "keywords_long", "noindex", "cover_image", "cover_alt"];
const ALL_FIELDS = [...new Set([...FIELDS, ...PRODUCT_FIELDS, ...PAGE_FIELDS])];

const fieldsFor = (kind: Kind) =>
  kind === "products" ? PRODUCT_FIELDS : kind === "pages" ? PAGE_FIELDS : FIELDS;
const tableFor = (kind: Kind) => kind;

const DDL = `
CREATE TABLE IF NOT EXISTS articles (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL, lang TEXT NOT NULL DEFAULT 'zh', title TEXT NOT NULL, content TEXT NOT NULL DEFAULT '', excerpt TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'draft', meta_title TEXT NOT NULL DEFAULT '', meta_description TEXT NOT NULL DEFAULT '', keywords_short TEXT NOT NULL DEFAULT '', keywords_long TEXT NOT NULL DEFAULT '', og_title TEXT NOT NULL DEFAULT '', og_description TEXT NOT NULL DEFAULT '', og_image TEXT NOT NULL DEFAULT '', canonical_url TEXT NOT NULL DEFAULT '', noindex INTEGER NOT NULL DEFAULT 0, cover_image TEXT NOT NULL DEFAULT '', cover_alt TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')), UNIQUE(slug, lang));
CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL, lang TEXT NOT NULL DEFAULT 'zh', title TEXT NOT NULL, content TEXT NOT NULL DEFAULT '', excerpt TEXT NOT NULL DEFAULT '', price_label TEXT NOT NULL DEFAULT '', contact_label TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'draft', meta_title TEXT NOT NULL DEFAULT '', meta_description TEXT NOT NULL DEFAULT '', keywords_short TEXT NOT NULL DEFAULT '', keywords_long TEXT NOT NULL DEFAULT '', og_title TEXT NOT NULL DEFAULT '', og_description TEXT NOT NULL DEFAULT '', og_image TEXT NOT NULL DEFAULT '', canonical_url TEXT NOT NULL DEFAULT '', noindex INTEGER NOT NULL DEFAULT 0, cover_image TEXT NOT NULL DEFAULT '', cover_alt TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')), UNIQUE(slug, lang));
CREATE TABLE IF NOT EXISTS pages (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL, lang TEXT NOT NULL DEFAULT 'zh', title TEXT NOT NULL, content TEXT NOT NULL DEFAULT '', excerpt TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'draft', parent_slug TEXT NOT NULL DEFAULT '', sort_order INTEGER NOT NULL DEFAULT 0, meta_title TEXT NOT NULL DEFAULT '', meta_description TEXT NOT NULL DEFAULT '', keywords_short TEXT NOT NULL DEFAULT '', keywords_long TEXT NOT NULL DEFAULT '', noindex INTEGER NOT NULL DEFAULT 0, cover_image TEXT NOT NULL DEFAULT '', cover_alt TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')), UNIQUE(slug, lang));
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL DEFAULT '');
CREATE TABLE IF NOT EXISTS inquiries (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL DEFAULT '', company TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '', line TEXT NOT NULL DEFAULT '', services TEXT NOT NULL DEFAULT '', budget TEXT NOT NULL DEFAULT '', timeline TEXT NOT NULL DEFAULT '', message TEXT NOT NULL DEFAULT '', attachment_name TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'new', created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS admin_users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL DEFAULT '', role TEXT NOT NULL DEFAULT 'editor', created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE UNIQUE INDEX IF NOT EXISTS uq_articles_slug_lang ON articles(slug, lang);
CREATE UNIQUE INDEX IF NOT EXISTS uq_products_slug_lang ON products(slug, lang);
CREATE TABLE IF NOT EXISTS next_cache (cache_key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS revalidations (tag TEXT NOT NULL, revalidatedAt INTEGER NOT NULL, stale INTEGER, expire INTEGER default NULL, UNIQUE(tag) ON CONFLICT REPLACE);
`;

// ---- environment ---------------------------------------------------------
let cachedEnv: any = undefined; // undefined = not tried yet
export async function getEnv(): Promise<any> {
  if (cachedEnv !== undefined) return cachedEnv;
  try {
    const ctx: any = await (getCloudflareContext() as any);
    cachedEnv = ctx?.env ?? null;
  } catch {
    cachedEnv = null;
  }
  return cachedEnv;
}

export function envVar(env: any, key: string): string {
  return (env?.[key] ?? process.env[key] ?? "") as string;
}

type D1Stmt = {
  bind(...v: any[]): D1Stmt;
  all(): Promise<{ results?: any[] }>;
  first(): Promise<any>;
  run(): Promise<any>;
};
type D1 = { prepare(sql: string): D1Stmt; batch?(stmts: D1Stmt[]): Promise<any[]> };

// Run several statements in ONE D1 round trip when the binding supports
// batch(); otherwise run them one by one. D1 batch() executes statements
// in order and returns one result per statement, so a CREATE TABLE followed
// by a SELECT on that table in the same batch is safe.
async function batchOrSeq(d1: D1, stmts: D1Stmt[]): Promise<any[]> {
  if (typeof d1.batch === "function") return d1.batch(stmts);
  const out: any[] = [];
  for (const s of stmts) out.push(await s.all().catch(() => null));
  return out;
}

async function getD1(): Promise<D1 | null> {
  const env = await getEnv();
  return (env?.DB as D1) ?? null;
}

// ---- setup: probe once, seed only on a fresh/empty DB --------------------
let setupState: "unknown" | "pending" | "done" = "unknown";
let setupPromise: Promise<void> | null = null;

async function runDDL(d1: D1) {
  for (const stmt of DDL.split(";").map((s) => s.trim()).filter(Boolean)) {
    await d1.prepare(stmt).run();
  }
}

async function seedAll(d1: D1) {
  const withCover = (r: any) => ({ ...r, cover_image: r.cover_image || coverFor(r.slug) || "", cover_alt: r.cover_alt || "" });
  for (const r of seedArticles) await saveRow(d1, "articles", withCover(r));
  for (const r of seedProducts) await saveRow(d1, "products", withCover(r));
  for (const r of seedPages) await saveRow(d1, "pages", withCover(r));
}

// Admin allowlist table: create it if missing and seed the first owner
// only while the table is empty. Runs on every fresh isolate (once, via
// setupState) even when the content tables already exist — otherwise a
// live DB created before this table existed would never get it.
// One batched round trip (CREATE + COUNT), plus one INSERT only when the
// table is actually empty — never a blind write per request.
async function ensureAdminUsers(d1: D1): Promise<void> {
  const [, countRes] = await batchOrSeq(d1, [
    d1.prepare(
      `CREATE TABLE IF NOT EXISTS admin_users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL DEFAULT '', role TEXT NOT NULL DEFAULT 'editor', created_at TEXT NOT NULL DEFAULT (datetime('now')))`
    ),
    d1.prepare("SELECT COUNT(*) AS c FROM admin_users"),
  ]);
  const n = Number(countRes?.results?.[0]?.c ?? 0);
  if (n === 0) {
    await d1
      .prepare(`INSERT OR IGNORE INTO admin_users (email, name, role) VALUES (?, ?, ?)`)
      .bind(OWNER_SEED.email, OWNER_SEED.name, OWNER_SEED.role)
      .run();
  }
}

// Incremental-cache + tag-cache tables: create them if missing on every
// fresh isolate, even when the content tables already exist — same reason
// as ensureAdminUsers: a live DB seeded before these tables existed would
// never get them (runDDL only runs on a fresh/empty DB), and without
// next_cache every cache get()/set() fails silently, so the front would
// never serve a cache HIT. One batched round trip.
async function ensureCacheTables(d1: D1): Promise<void> {
  await batchOrSeq(d1, [
    d1.prepare(
      `CREATE TABLE IF NOT EXISTS next_cache (cache_key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at INTEGER NOT NULL)`
    ),
    d1.prepare(
      `CREATE TABLE IF NOT EXISTS revalidations (tag TEXT NOT NULL, revalidatedAt INTEGER NOT NULL, stale INTEGER, expire INTEGER default NULL, UNIQUE(tag) ON CONFLICT REPLACE)`
    ),
  ]);
}

// Seed pages added after the live DB was first seeded (e.g. the privacy
// page) would otherwise never appear: the full seed only runs on a
// fresh/empty DB. Insert any seed page that is missing (by slug+lang)
// without touching rows an admin has edited. Runs once per isolate.
// One read for everything already there, then a single batch insert for
// only the rows that are actually missing — never 16 blind writes.
async function ensureSeedPages(d1: D1): Promise<void> {
  const f = fieldsFor("pages");
  const withCover = (r: any) => ({ ...r, cover_image: r.cover_image || coverFor(r.slug) || "", cover_alt: r.cover_alt || "" });
  const { results } = await d1.prepare(`SELECT slug, lang FROM pages`).all().catch(() => ({ results: [] }));
  const have = new Set((results || []).map((r: any) => `${r.slug}|${r.lang}`));
  const missing = seedPages.filter((r: any) => !have.has(`${r.slug}|${r.lang}`));
  if (!missing.length) return;
  const val = (row: any) => (x: string) => (x === "noindex" ? (row[x] ? 1 : 0) : row[x] ?? "");
  await batchOrSeq(
    d1,
    missing.map((r) => {
      const row = withCover(r);
      return d1
        .prepare(`INSERT OR IGNORE INTO pages (${f.join(", ")}) VALUES (${f.map(() => "?").join(", ")})`)
        .bind(...f.map(val(row)));
    })
  );
}

async function ensureSetup(d1: D1): Promise<void> {
  if (setupState === "done") return;
  if (setupPromise) return setupPromise;
  setupPromise = (async () => {
    try {
      const row = await d1.prepare("SELECT COUNT(*) AS c FROM articles").first();
      if (row && Number(row.c) > 0) {
        await ensureAdminUsers(d1);
        await ensureCacheTables(d1);
        await ensureSeedPages(d1);
        setupState = "done";
        return;
      }
      // Tables exist but are empty (or the count query itself worked on a
      // fresh DB): create anything missing, then seed.
      await runDDL(d1);
      await seedAll(d1);
      await ensureAdminUsers(d1);
    } catch {
      // Tables missing entirely (or DDL needed): create + seed.
      await runDDL(d1);
      await seedAll(d1);
      await ensureAdminUsers(d1);
    }
    setupState = "done";
  })();
  return setupPromise;
}

// ---- local JSON fallback (dev without D1) --------------------------------
let mem: any = null;
async function loadJson(): Promise<any> {
  if (mem) return mem;
  const { promises: fs } = await import("fs");
  const path = await import("path");
  const file = path.join(process.cwd(), "data", "db.json");
  try {
    mem = JSON.parse(await fs.readFile(file, "utf-8"));
    mem.pages = mem.pages || [];
    mem.inquiries = mem.inquiries || [];
    mem.settings = mem.settings || {};
    // DB files created before the allowlist existed have no admin_users
    // key — seed the first owner once, same rule as D1 (only when missing).
    if (!Array.isArray(mem.admin_users)) {
      mem.admin_users = [{ id: 1, ...OWNER_SEED, created_at: new Date().toISOString() }];
      await persistJson();
    }
    // Seed pages added later (e.g. privacy) are appended when missing,
    // same rule as D1 — never overwrites rows an admin has edited.
    let addedPage = false;
    for (const r of seedPages) {
      if (!mem.pages.some((p: any) => p.slug === r.slug && p.lang === r.lang)) {
        const id = Math.max(0, ...mem.pages.map((p: any) => p.id || 0)) + 1;
        mem.pages.push({ id, ...r, noindex: 0, cover_image: r.cover_image || coverFor(r.slug) || "", cover_alt: r.cover_alt || "" });
        addedPage = true;
      }
    }
    if (addedPage) await persistJson();
  } catch {
    const withCover = (r: any, i: number) => ({ id: i + 1, ...r, noindex: 0, cover_image: r.cover_image || coverFor(r.slug) || "", cover_alt: r.cover_alt || "" });
    mem = {
      articles: seedArticles.map((a, i) => withCover(a, i)),
      products: seedProducts.map((a, i) => withCover(a, i)),
      pages: seedPages.map((a, i) => withCover(a, i)),
      inquiries: [],
      settings: {},
      admin_users: [{ id: 1, ...OWNER_SEED, created_at: new Date().toISOString() }],
    };
    try {
      await fs.mkdir(path.join(process.cwd(), "data"), { recursive: true });
      await fs.writeFile(file, JSON.stringify(mem, null, 2));
    } catch { /* read-only fs: keep in memory */ }
  }
  return mem;
}
async function persistJson() {
  if (!mem) return;
  try {
    const { promises: fs } = await import("fs");
    const path = await import("path");
    await fs.writeFile(path.join(process.cwd(), "data", "db.json"), JSON.stringify(mem, null, 2));
  } catch { /* Workers / read-only: ignore */ }
}

function row(r: any): Item | null {
  if (!r) return null;
  const out: any = { ...r, noindex: !!r.noindex };
  for (const k of ALL_FIELDS) if (out[k] === undefined) out[k] = "";
  if (out.parent_slug === undefined) out.parent_slug = "";
  if (out.sort_order === undefined) out.sort_order = 0;
  return out as Item;
}

// ---- D1 row write (upsert by slug+lang) ----------------------------------
async function saveRow(d1: D1, kind: Kind, data: any): Promise<number> {
  const f = fieldsFor(kind);
  const table = tableFor(kind);
  const val = (x: string) => (x === "noindex" ? (data[x] ? 1 : 0) : data[x] ?? "");
  const setSql = `${f.map((x) => `${x} = ?`).join(", ")}, updated_at = datetime('now')`;
  if (data.id) {
    await d1.prepare(`UPDATE ${table} SET ${setSql} WHERE id = ?`).bind(...f.map(val), Number(data.id)).run();
    return Number(data.id);
  }
  const existing = await d1.prepare(`SELECT id FROM ${table} WHERE slug = ? AND lang = ?`).bind(data.slug, data.lang).first();
  if (existing) {
    await d1.prepare(`UPDATE ${table} SET ${setSql} WHERE id = ?`).bind(...f.map(val), Number(existing.id)).run();
    return Number(existing.id);
  }
  const r = await d1.prepare(`INSERT INTO ${table} (${f.join(", ")}) VALUES (${f.map(() => "?").join(", ")})`).bind(...f.map(val)).run();
  return r?.meta?.last_row_id ?? 0;
}

// ---- public API ----------------------------------------------------------
// React cache(): generateMetadata and the page component fetch the same
// rows during one request (e.g. a detail page's get() runs twice) — one
// D1 read per unique (kind, lang) instead of two. Front reads only;
// admin writes go through save()/remove() and redirect to a fresh request.
export const list = cache(async (kind: Kind, lang: string, onlyPublished = true): Promise<Item[]> => {
  const d1 = await getD1();
  if (d1) {
    await ensureSetup(d1);
    const { results } = await d1.prepare(
      `SELECT * FROM ${tableFor(kind)} WHERE lang = ? ${onlyPublished ? "AND status='published'" : ""} ORDER BY ${kind === "pages" ? "sort_order ASC, id ASC" : "id ASC"}`
    ).bind(lang).all().catch(() => ({ results: [] }));
    return (results || []).map(row) as Item[];
  }
  const db = await loadJson();
  return db[kind].filter((r: any) => r.lang === lang && (!onlyPublished || r.status === "published")).map(row).filter((x: Item | null): x is Item => x !== null);
});

export const get = cache(async (kind: Kind, slug: string, lang: string): Promise<Item | null> => {
  const d1 = await getD1();
  if (d1) {
    await ensureSetup(d1);
    return row(await d1.prepare(`SELECT * FROM ${tableFor(kind)} WHERE slug = ? AND lang = ?`).bind(slug, lang).first());
  }
  const db = await loadJson();
  return row(db[kind].find((r: any) => r.slug === slug && r.lang === lang)) ?? null;
});

export async function getById(kind: Kind, id: number): Promise<Item | null> {
  const d1 = await getD1();
  if (d1) {
    await ensureSetup(d1);
    return row(await d1.prepare(`SELECT * FROM ${tableFor(kind)} WHERE id = ?`).bind(Number(id)).first());
  }
  const db = await loadJson();
  return row(db[kind].find((r: any) => r.id === Number(id))) ?? null;
}

export async function listAll(kind: Kind): Promise<Item[]> {
  const d1 = await getD1();
  if (d1) {
    await ensureSetup(d1);
    const { results } = await d1.prepare(
      `SELECT * FROM ${tableFor(kind)} ORDER BY ${kind === "pages" ? "lang, sort_order, id" : "lang, id"}`
    ).all().catch(() => ({ results: [] }));
    return (results || []).map(row) as Item[];
  }
  const db = await loadJson();
  return [...db[kind]].map(row).filter((x: Item | null): x is Item => x !== null);
}

export async function save(kind: Kind, data: any): Promise<number> {
  const d1 = await getD1();
  if (d1) {
    await ensureSetup(d1);
    return saveRow(d1, kind, data);
  }
  const db = await loadJson();
  if (data.id) {
    const i = db[kind].findIndex((r: any) => r.id === Number(data.id));
    if (i >= 0) db[kind][i] = { ...db[kind][i], ...data, id: Number(data.id), noindex: !!data.noindex };
  } else {
    const ex = db[kind].find((r: any) => r.slug === data.slug && r.lang === data.lang);
    if (ex) {
      Object.assign(ex, data, { id: ex.id, noindex: !!data.noindex });
      data.id = ex.id;
    } else {
      const id = Math.max(0, ...db[kind].map((r: any) => r.id)) + 1;
      db[kind].push({ id, ...data, noindex: !!data.noindex });
      data.id = id;
    }
  }
  await persistJson();
  return Number(data.id);
}

export async function remove(kind: Kind, id: number): Promise<void> {
  const d1 = await getD1();
  if (d1) {
    await ensureSetup(d1);
    await d1.prepare(`DELETE FROM ${tableFor(kind)} WHERE id = ?`).bind(Number(id)).run();
    return;
  }
  const db = await loadJson();
  db[kind] = db[kind].filter((r: any) => r.id !== Number(id));
  await persistJson();
}

export async function getSetting(key: string): Promise<any> {
  const d1 = await getD1();
  if (d1) {
    await ensureSetup(d1);
    const r = await d1.prepare(`SELECT value FROM settings WHERE key = ?`).bind(key).first().catch(() => null);
    return r ? JSON.parse(r.value) : null;
  }
  const db = await loadJson();
  return db.settings[key] ?? null;
}

export async function setSetting(key: string, value: any): Promise<void> {
  const v = JSON.stringify(value);
  const d1 = await getD1();
  if (d1) {
    await ensureSetup(d1);
    await d1.prepare(`INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`).bind(key, v).run();
    return;
  }
  const db = await loadJson();
  db.settings[key] = value;
  await persistJson();
}

export async function getAllSettings(): Promise<Record<string, any>> {
  const d1 = await getD1();
  if (d1) {
    await ensureSetup(d1);
    const { results } = await d1.prepare(`SELECT key, value FROM settings`).all().catch(() => ({ results: [] }));
    const out: Record<string, any> = {};
    for (const r of results || []) {
      try { out[r.key] = JSON.parse(r.value); } catch { /* ignore */ }
    }
    return out;
  }
  const db = await loadJson();
  return { ...db.settings };
}

export async function addInquiry(data: any): Promise<number> {
  const d1 = await getD1();
  if (d1) {
    await ensureSetup(d1);
    const r = await d1.prepare(
      `INSERT INTO inquiries (name, company, email, phone, line, services, budget, timeline, message, attachment_name, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')`
    ).bind(data.name || "", data.company || "", data.email || "", data.phone || "", data.line || "", data.services || "", data.budget || "", data.timeline || "", data.message || "", data.attachment_name || "").run();
    return r?.meta?.last_row_id ?? 0;
  }
  const db = await loadJson();
  const id = Math.max(0, ...db.inquiries.map((r: any) => r.id)) + 1;
  db.inquiries.push({ id, ...data, status: "new", created_at: new Date().toISOString() });
  await persistJson();
  return id;
}

export async function listInquiries(): Promise<Inquiry[]> {
  const d1 = await getD1();
  if (d1) {
    await ensureSetup(d1);
    const { results } = await d1.prepare(`SELECT * FROM inquiries ORDER BY id DESC`).all().catch(() => ({ results: [] }));
    return (results || []) as Inquiry[];
  }
  const db = await loadJson();
  return [...db.inquiries].reverse();
}

export async function updateInquiry(id: number, status: string): Promise<void> {
  const d1 = await getD1();
  if (d1) {
    await ensureSetup(d1);
    await d1.prepare(`UPDATE inquiries SET status = ? WHERE id = ?`).bind(status, Number(id)).run();
    return;
  }
  const db = await loadJson();
  const it = db.inquiries.find((r: any) => r.id === Number(id));
  if (it) it.status = status;
  await persistJson();
}

export async function removeInquiry(id: number): Promise<void> {
  const d1 = await getD1();
  if (d1) {
    await ensureSetup(d1);
    await d1.prepare(`DELETE FROM inquiries WHERE id = ?`).bind(Number(id)).run();
    return;
  }
  const db = await loadJson();
  db.inquiries = db.inquiries.filter((r: any) => r.id !== Number(id));
  await persistJson();
}

// ---- Admin allowlist (admin_users) --------------------------------------
export async function listAdminUsers(): Promise<AdminUser[]> {
  const d1 = await getD1();
  if (d1) {
    await ensureSetup(d1);
    const { results } = await d1
      .prepare(`SELECT * FROM admin_users ORDER BY id ASC`)
      .all()
      .catch(() => ({ results: [] }));
    return (results || []) as AdminUser[];
  }
  const db = await loadJson();
  return [...(db.admin_users || [])] as AdminUser[];
}

export async function getAdminUser(email: string): Promise<AdminUser | null> {
  const key = String(email || "").trim().toLowerCase();
  if (!key) return null;
  const d1 = await getD1();
  if (d1) {
    await ensureSetup(d1);
    const r = await d1.prepare(`SELECT * FROM admin_users WHERE email = ?`).bind(key).first().catch(() => null);
    return (r as AdminUser | null) ?? null;
  }
  const db = await loadJson();
  return (db.admin_users || []).find((u: any) => String(u.email || "").toLowerCase() === key) ?? null;
}

export async function addAdminUser(email: string, name: string, role: AdminRole): Promise<number> {
  const key = String(email || "").trim().toLowerCase();
  if (!key || !key.includes("@")) throw new Error("email 格式不正確");
  if (!ADMIN_ROLES.includes(role)) throw new Error("角色不正確");
  const d1 = await getD1();
  if (d1) {
    await ensureSetup(d1);
    const existing = await getAdminUser(key);
    if (existing) throw new Error("這個 Gmail 已經在名單裡了");
    const r = await d1
      .prepare(`INSERT INTO admin_users (email, name, role) VALUES (?, ?, ?)`)
      .bind(key, String(name || "").trim(), role)
      .run();
    return r?.meta?.last_row_id ?? 0;
  }
  const db = await loadJson();
  if ((db.admin_users || []).some((u: any) => String(u.email || "").toLowerCase() === key)) {
    throw new Error("這個 Gmail 已經在名單裡了");
  }
  const id = Math.max(0, ...(db.admin_users || []).map((u: any) => u.id)) + 1;
  db.admin_users.push({ id, email: key, name: String(name || "").trim(), role, created_at: new Date().toISOString() });
  await persistJson();
  return id;
}

export async function removeAdminUser(id: number): Promise<void> {
  const d1 = await getD1();
  if (d1) {
    await ensureSetup(d1);
    await d1.prepare(`DELETE FROM admin_users WHERE id = ?`).bind(Number(id)).run();
    return;
  }
  const db = await loadJson();
  db.admin_users = (db.admin_users || []).filter((u: any) => u.id !== Number(id));
  await persistJson();
}

export async function countOwners(): Promise<number> {
  const users = await listAdminUsers();
  return users.filter((u) => u.role === "owner").length;
}

// Merged runtime settings: config defaults + stored overrides.
// React cache(): layout + generateMetadata + page all ask for settings
// during one request — one D1 read instead of three. Safe for admin
// actions: every action reads settings before its own setSetting, then
// redirects, so the next render is a fresh request.
export const getSiteSettings = cache(async (): Promise<{ site: any; nav: any }> => {
  const stored: Record<string, any> = await getAllSettings().catch(() => ({}));
  const site = { ...cfg, ...(stored.site || {}) };
  site.analytics = { ...cfg.analytics, ...((stored.site || {}).analytics || {}) };
  site.colours = { ...cfg.colours, ...((stored.site || {}).colours || {}) };
  site.sections = { ...cfg.sections, ...((stored.site || {}).sections || {}) };
  site.pricing = (stored.site && stored.site.pricing) || cfg.pricing;
  const { defaultNav } = await import("./data/content");
  let nav = stored.nav || defaultNav;
  // The homepage pricing section was removed (2026-12-27 redesign): the
  // menu saved in D1 still points the 合作方式 item at #pricing — retarget
  // it to the process section at read time so the saved menu keeps working.
  // Same for the work item: services + works merged into one homepage
  // section (id "services"), so a saved #work anchor retargets there.
  if (Array.isArray(nav)) {
    nav = nav.map((it: any) => {
      if (it?.targetType === "section" && it?.target === "pricing") return { ...it, target: "process" };
      if (it?.targetType === "section" && it?.target === "work") return { ...it, target: "services" };
      return it;
    });
  }
  return { site, nav };
});

export { heroImage };
