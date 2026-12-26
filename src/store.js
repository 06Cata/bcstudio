// Data layer: D1 on Cloudflare Workers, in-memory seed + optional file hooks locally.
// The Node server (src/server.js) injects file read/write hooks so local edits
// persist to data/db.json. On Workers, D1 is the store; without D1 it is in-memory.
//
// v2 schema notes:
// - articles/products are UNIQUE(slug, lang) in migrations/0001_init.sql.
//   The live D1 was created from the v1 migration (UNIQUE(slug) only), so
//   save() upserts by (slug, lang) in code instead of relying on the
//   constraint — admin create/update works on both schemas. Migration
//   0002 rebuilds the live tables with UNIQUE(slug, lang) when applied.
// - pages / settings / inquiries tables are created by migration 0002 and
//   also by ensureSchema() (CREATE TABLE IF NOT EXISTS) on first request,
//   so the live D1 gets them without a manual migration run.
//
// v2.1 live-DB tolerance (found 2026-12-26 during live verification):
// The live D1 was built by hand in the D1 console during the v1 deploy, so
// its articles/products tables do not provably match migrations/0001_init.sql
// (the v1 report even claimed they lacked `status`, which the file has).
// Live check showed the seed had produced ZERO rows: the first failing
// INSERT aborted the whole seed and the error was swallowed. Two guards:
//  (a) save() probes the real columns with PRAGMA table_info (supported
//      by D1) and only writes columns that exist;
//  (b) seedD1IfEmpty() catches per-row failures and keeps going, so one
//      bad row (e.g. an es/vi row blocked by the old UNIQUE(slug)) never
//      aborts the rest of the seed. Full multi-language rows still need
//      migration 0002 applied to the live D1.
//
// v2.2 (same day): v2.1 fixed articles + pages live, but the zh products
// list stayed empty and every product detail 404 — the live products table
// differs from articles in some way the probe alone cannot fix (e.g. it
// lacks `status`, so rows are invisible to the published filter, or it has
// an extra NOT NULL column with no default, so INSERTs fail). Two more
// guards:
//  (c) ensureSchema() now REPAIRS a hand-built table: any expected column
//      that is missing gets added with ALTER TABLE ADD COLUMN (D1 supports
//      it). Rows that were seeded while `status` was missing got the
//      'draft' default, so the seed re-publishes seed rows when (and only
//      when) the status column was just repaired.
//  (d) save() fills unknown NOT NULL columns that have no default with an
//      empty value on INSERT, so an extra hand-typed required column cannot
//      block the write either.
import { seedArticles, seedProducts } from "./seed.js";
import { seedPages, defaultNav } from "./content.js";
import { siteConfig as cfg } from "../config/site.js";
const FIELDS = ["slug", "lang", "title", "content", "excerpt", "status", "meta_title", "meta_description", "keywords_short", "keywords_long", "og_title", "og_description", "og_image", "canonical_url", "noindex", "cover_image", "cover_alt"];
const PRODUCT_FIELDS = [...FIELDS, "price_label", "contact_label"];
const PAGE_FIELDS = ["slug", "lang", "title", "content", "excerpt", "status", "parent_slug", "sort_order", "meta_title", "meta_description", "keywords_short", "keywords_long", "noindex", "cover_image", "cover_alt"];
function freshDb() {
  return {
    articles: seedArticles.map((a, i) => ({ id: i + 1, ...a, noindex: 0, og_image: "", canonical_url: "", cover_image: "" })),
    products: seedProducts.map((a, i) => ({ id: i + 1, ...a, noindex: 0, og_image: "", canonical_url: "", cover_image: "" })),
    pages: seedPages.map((a, i) => ({ id: i + 1, ...a, noindex: 0, og_image: "", canonical_url: "", cover_image: "" })),
    inquiries: [],
    settings: {}
  };
}
export function createStore(env, hooks = {}) {
  const d1 = env?.DB;
  let mem = null;
  async function load() {
    if (mem) return mem;
    if (hooks.readFile) { try { mem = JSON.parse(await hooks.readFile()); mem.pages = mem.pages || seedPages.map((a, i) => ({ id: i + 1, ...a })); mem.inquiries = mem.inquiries || []; mem.settings = mem.settings || {}; } catch { mem = freshDb(); await hooks.writeFile(JSON.stringify(mem, null, 2)); } }
    else mem = freshDb();
    return mem;
  }
  async function persist() { if (hooks.writeFile && mem) await hooks.writeFile(JSON.stringify(mem, null, 2)); }
  const table = (k) => k === "products" ? "products" : k === "pages" ? "pages" : "articles";
  const fields = (k) => k === "products" ? PRODUCT_FIELDS : k === "pages" ? PAGE_FIELDS : FIELDS;
  // Normalise a row: a live table may lack columns, so fill missing fields
  // with "" instead of letting templates print "undefined".
  const ALL_FIELDS = [...new Set([...FIELDS, ...PRODUCT_FIELDS, ...PAGE_FIELDS])];
  const row = (r) => {
    if (!r) return null;
    const out = { ...r, noindex: !!r.noindex };
    for (const k of ALL_FIELDS) if (out[k] === undefined) out[k] = "";
    if (out.parent_slug === undefined) out.parent_slug = "";
    if (out.sort_order === undefined) out.sort_order = 0;
    return out;
  };
  // Real columns of a D1 table (PRAGMA table_info is supported by D1).
  // Returns a Map name -> { type, notnull, dflt, pk }, or null when the
  // probe fails or the table has no columns, in which case callers fall
  // back to the full field list and let SQLite report.
  const colCache = {};
  async function tableInfo(name) {
    if (!d1) return null;
    if (colCache[name]) return colCache[name];
    try {
      const { results } = await d1.prepare(`PRAGMA table_info(${name})`).all();
      if (!results || results.length === 0) return null;
      const info = new Map(results.map((r) => [r.name, { type: r.type || "", notnull: !!r.notnull, dflt: r.dflt_value ?? null, pk: !!r.pk }]));
      colCache[name] = info;
      return info;
    } catch { return null; }
  }
  async function list(kind, lang, onlyPublished = true) {
    if (d1) { const ord = kind === "pages" ? "ORDER BY sort_order ASC, id ASC" : "ORDER BY id ASC"; const { results } = await d1.prepare(`SELECT * FROM ${table(kind)} WHERE lang = ? ${onlyPublished ? "AND status='published'" : ""} ${ord}`).bind(lang).all().catch(() => ({ results: [] })); return (results || []).map(row); }
    const db = await load(); return db[kind].filter(r => r.lang === lang && (!onlyPublished || r.status === "published"));
  }
  async function get(kind, slug, lang) {
    if (d1) return row(await d1.prepare(`SELECT * FROM ${table(kind)} WHERE slug = ? AND lang = ?`).bind(slug, lang).first());
    const db = await load(); return db[kind].find(r => r.slug === slug && r.lang === lang) || null;
  }
  async function getById(kind, id) {
    if (d1) return row(await d1.prepare(`SELECT * FROM ${table(kind)} WHERE id = ?`).bind(Number(id)).first());
    const db = await load(); return db[kind].find(r => r.id === Number(id)) || null;
  }
  async function listAll(kind) {
    if (d1) { const ord = kind === "pages" ? "ORDER BY lang, sort_order, id" : "ORDER BY lang, id"; const { results } = await d1.prepare(`SELECT * FROM ${table(kind)} ${ord}`).all().catch(() => ({ results: [] })); return (results || []).map(row); }
    const db = await load(); return [...db[kind]];
  }
  async function save(kind, data) {
    const f = fields(kind);
    if (d1) {
      // Write only columns the live table actually has. The v1 live D1 was
      // built by hand and may lack columns; a blind full-field INSERT would
      // throw "no such column" and abort the whole seed.
      const cols = await tableInfo(table(kind));
      const wf = cols ? f.filter((x) => cols.has(x)) : f;
      if (wf.length === 0) throw new Error(`no writable columns in ${table(kind)}`);
      const hasUpdated = !cols || cols.has("updated_at");
      const val = (x) => x === "noindex" ? (data[x] ? 1 : 0) : (data[x] ?? "");
      const setSql = `${wf.map((x) => `${x} = ?`).join(", ")}${hasUpdated ? ", updated_at = datetime('now')" : ""}`;
      if (data.id) { await d1.prepare(`UPDATE ${table(kind)} SET ${setSql} WHERE id = ?`).bind(...wf.map(val), Number(data.id)).run(); return Number(data.id); }
      // Upsert by (slug, lang): the live D1 still has UNIQUE(slug) only, so a
      // plain INSERT of a second language would fail. Update if it exists.
      const existing = await d1.prepare(`SELECT id FROM ${table(kind)} WHERE slug = ? AND lang = ?`).bind(data.slug, data.lang).first();
      if (existing) { await d1.prepare(`UPDATE ${table(kind)} SET ${setSql} WHERE id = ?`).bind(...wf.map(val), Number(existing.id)).run(); return Number(existing.id); }
      // Unknown columns that REQUIRE a value (NOT NULL, no default) must be
      // filled, or the INSERT fails — a hand-built live table may carry an
      // extra hand-typed required column (e.g. `price TEXT NOT NULL`).
      const extra = [];
      if (cols) for (const [name, c] of cols) {
        if (c.pk || wf.includes(name)) continue;
        if (c.notnull && (c.dflt === null || c.dflt === undefined)) extra.push([name, /int/i.test(c.type || "") ? 0 : ""]);
      }
      const icols = [...wf, ...extra.map((e) => e[0])];
      const ivals = [...wf.map(val), ...extra.map((e) => e[1])];
      const r = await d1.prepare(`INSERT INTO ${table(kind)} (${icols.join(", ")}) VALUES (${icols.map(() => "?").join(", ")})`).bind(...ivals).run(); return r.meta.last_row_id;
    }
    const db = await load();
    if (data.id) { const i = db[kind].findIndex(r => r.id === Number(data.id)); if (i >= 0) db[kind][i] = { ...db[kind][i], ...data, id: Number(data.id), noindex: !!data.noindex }; }
    else {
      const ex = db[kind].find(r => r.slug === data.slug && r.lang === data.lang);
      if (ex) { Object.assign(ex, data, { id: ex.id, noindex: !!data.noindex }); data.id = ex.id; }
      else { const id = Math.max(0, ...db[kind].map(r => r.id)) + 1; db[kind].push({ id, ...data, noindex: !!data.noindex }); data.id = id; }
    }
    await persist(); return Number(data.id);
  }
  async function remove(kind, id) {
    if (d1) { await d1.prepare(`DELETE FROM ${table(kind)} WHERE id = ?`).bind(Number(id)).run(); return; }
    const db = await load(); db[kind] = db[kind].filter(r => r.id !== Number(id)); await persist();
  }
  // ── Settings (key/value JSON; overrides config/site.js at runtime) ──
  async function getSetting(key) {
    if (d1) { const r = await d1.prepare(`SELECT value FROM settings WHERE key = ?`).bind(key).first().catch(() => null); return r ? JSON.parse(r.value) : null; }
    const db = await load(); return db.settings[key] ?? null;
  }
  async function setSetting(key, value) {
    const v = JSON.stringify(value);
    if (d1) { await d1.prepare(`INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`).bind(key, v).run(); return; }
    const db = await load(); db.settings[key] = value; await persist();
  }
  async function getAllSettings() {
    if (d1) { const { results } = await d1.prepare(`SELECT key, value FROM settings`).all().catch(() => ({ results: [] })); const out = {}; for (const r of results || []) { try { out[r.key] = JSON.parse(r.value); } catch { /* ignore */ } } return out; }
    const db = await load(); return { ...db.settings };
  }
  // ── Inquiries (contact form) ──
  async function addInquiry(data) {
    if (d1) { const r = await d1.prepare(`INSERT INTO inquiries (name, company, email, phone, line, services, budget, timeline, message, attachment_name, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')`).bind(data.name || "", data.company || "", data.email || "", data.phone || "", data.line || "", data.services || "", data.budget || "", data.timeline || "", data.message || "", data.attachment_name || "").run(); return r.meta.last_row_id; }
    const db = await load(); const id = Math.max(0, ...db.inquiries.map(r => r.id)) + 1; db.inquiries.push({ id, ...data, status: "new", created_at: new Date().toISOString() }); await persist(); return id;
  }
  async function listInquiries() {
    if (d1) { const { results } = await d1.prepare(`SELECT * FROM inquiries ORDER BY id DESC`).all().catch(() => ({ results: [] })); return results || []; }
    const db = await load(); return [...db.inquiries].reverse();
  }
  async function updateInquiry(id, status) {
    if (d1) { await d1.prepare(`UPDATE inquiries SET status = ? WHERE id = ?`).bind(status, Number(id)).run(); return; }
    const db = await load(); const it = db.inquiries.find(r => r.id === Number(id)); if (it) it.status = status; await persist();
  }
  async function removeInquiry(id) {
    if (d1) { await d1.prepare(`DELETE FROM inquiries WHERE id = ?`).bind(Number(id)).run(); return; }
    const db = await load(); db.inquiries = db.inquiries.filter(r => r.id !== Number(id)); await persist();
  }
  return { list, get, getById, listAll, save, remove, getSetting, setSetting, getAllSettings, addInquiry, listInquiries, updateInquiry, removeInquiry };
}
// Create the tables if they do not exist yet (idempotent). The live D1
// never runs `wrangler d1 migrations apply` on deploy, so this is what makes
// pages/settings/inquiries — and a missing articles/products table — work on
// the deployed site. It cannot repair a table that already exists with the
// wrong columns; save() tolerates that by probing real columns instead.
const ARTICLES_DDL = `CREATE TABLE IF NOT EXISTS articles (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL, lang TEXT NOT NULL DEFAULT 'zh', title TEXT NOT NULL, content TEXT NOT NULL DEFAULT '', excerpt TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'draft', meta_title TEXT NOT NULL DEFAULT '', meta_description TEXT NOT NULL DEFAULT '', keywords_short TEXT NOT NULL DEFAULT '', keywords_long TEXT NOT NULL DEFAULT '', og_title TEXT NOT NULL DEFAULT '', og_description TEXT NOT NULL DEFAULT '', og_image TEXT NOT NULL DEFAULT '', canonical_url TEXT NOT NULL DEFAULT '', noindex INTEGER NOT NULL DEFAULT 0, cover_image TEXT NOT NULL DEFAULT '', cover_alt TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')), UNIQUE(slug, lang))`;
const PRODUCTS_DDL = `CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL, lang TEXT NOT NULL DEFAULT 'zh', title TEXT NOT NULL, content TEXT NOT NULL DEFAULT '', excerpt TEXT NOT NULL DEFAULT '', price_label TEXT NOT NULL DEFAULT '', contact_label TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'draft', meta_title TEXT NOT NULL DEFAULT '', meta_description TEXT NOT NULL DEFAULT '', keywords_short TEXT NOT NULL DEFAULT '', keywords_long TEXT NOT NULL DEFAULT '', og_title TEXT NOT NULL DEFAULT '', og_description TEXT NOT NULL DEFAULT '', og_image TEXT NOT NULL DEFAULT '', canonical_url TEXT NOT NULL DEFAULT '', noindex INTEGER NOT NULL DEFAULT 0, cover_image TEXT NOT NULL DEFAULT '', cover_alt TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')), UNIQUE(slug, lang))`;
// Columns a hand-built live table is expected to have (name + definition).
// slug/title are skipped: SQLite cannot ADD a NOT NULL column without a
// default, and a table missing those is beyond repair anyway.
const REPAIR_COLS = {
  articles: ["lang TEXT NOT NULL DEFAULT 'zh'", "content TEXT NOT NULL DEFAULT ''", "excerpt TEXT NOT NULL DEFAULT ''", "status TEXT NOT NULL DEFAULT 'draft'", "meta_title TEXT NOT NULL DEFAULT ''", "meta_description TEXT NOT NULL DEFAULT ''", "keywords_short TEXT NOT NULL DEFAULT ''", "keywords_long TEXT NOT NULL DEFAULT ''", "og_title TEXT NOT NULL DEFAULT ''", "og_description TEXT NOT NULL DEFAULT ''", "og_image TEXT NOT NULL DEFAULT ''", "canonical_url TEXT NOT NULL DEFAULT ''", "noindex INTEGER NOT NULL DEFAULT 0", "cover_image TEXT NOT NULL DEFAULT ''", "cover_alt TEXT NOT NULL DEFAULT ''", "created_at TEXT NOT NULL DEFAULT (datetime('now'))", "updated_at TEXT NOT NULL DEFAULT (datetime('now'))"],
  products: ["lang TEXT NOT NULL DEFAULT 'zh'", "content TEXT NOT NULL DEFAULT ''", "excerpt TEXT NOT NULL DEFAULT ''", "price_label TEXT NOT NULL DEFAULT ''", "contact_label TEXT NOT NULL DEFAULT ''", "status TEXT NOT NULL DEFAULT 'draft'", "meta_title TEXT NOT NULL DEFAULT ''", "meta_description TEXT NOT NULL DEFAULT ''", "keywords_short TEXT NOT NULL DEFAULT ''", "keywords_long TEXT NOT NULL DEFAULT ''", "og_title TEXT NOT NULL DEFAULT ''", "og_description TEXT NOT NULL DEFAULT ''", "og_image TEXT NOT NULL DEFAULT ''", "canonical_url TEXT NOT NULL DEFAULT ''", "noindex INTEGER NOT NULL DEFAULT 0", "cover_image TEXT NOT NULL DEFAULT ''", "cover_alt TEXT NOT NULL DEFAULT ''", "created_at TEXT NOT NULL DEFAULT (datetime('now'))", "updated_at TEXT NOT NULL DEFAULT (datetime('now'))"],
  pages: ["lang TEXT NOT NULL DEFAULT 'zh'", "content TEXT NOT NULL DEFAULT ''", "excerpt TEXT NOT NULL DEFAULT ''", "status TEXT NOT NULL DEFAULT 'draft'", "parent_slug TEXT NOT NULL DEFAULT ''", "sort_order INTEGER NOT NULL DEFAULT 0", "meta_title TEXT NOT NULL DEFAULT ''", "meta_description TEXT NOT NULL DEFAULT ''", "keywords_short TEXT NOT NULL DEFAULT ''", "keywords_long TEXT NOT NULL DEFAULT ''", "noindex INTEGER NOT NULL DEFAULT 0", "cover_image TEXT NOT NULL DEFAULT ''", "cover_alt TEXT NOT NULL DEFAULT ''", "created_at TEXT NOT NULL DEFAULT (datetime('now'))", "updated_at TEXT NOT NULL DEFAULT (datetime('now'))"],
  inquiries: ["name TEXT NOT NULL DEFAULT ''", "company TEXT NOT NULL DEFAULT ''", "email TEXT NOT NULL DEFAULT ''", "phone TEXT NOT NULL DEFAULT ''", "line TEXT NOT NULL DEFAULT ''", "services TEXT NOT NULL DEFAULT ''", "budget TEXT NOT NULL DEFAULT ''", "timeline TEXT NOT NULL DEFAULT ''", "message TEXT NOT NULL DEFAULT ''", "attachment_name TEXT NOT NULL DEFAULT ''", "status TEXT NOT NULL DEFAULT 'new'", "created_at TEXT NOT NULL DEFAULT (datetime('now'))"],
};
// Columns added by the repair in this process, per table. seedD1IfEmpty
// reads it to know a `status` column was just added (see below).
const repairedColumns = {};
async function repairTable(db, table, defs) {
  const added = [];
  let existing = new Set();
  try {
    const { results } = await db.prepare(`PRAGMA table_info(${table})`).all();
    existing = new Set((results || []).map((r) => r.name));
  } catch { return added; }
  for (const def of defs) {
    const name = def.split(" ")[0];
    if (existing.has(name)) continue;
    try {
      await db.prepare(`ALTER TABLE ${table} ADD COLUMN ${def}`).run();
      added.push(name);
      console.warn(`[schema] added missing column ${table}.${name}`);
    } catch { /* un-addable (e.g. no default) — leave it */ }
  }
  if (added.length) repairedColumns[table] = added;
  return added;
}
export async function ensureSchema(env) {
  if (!env?.DB) return;
  await env.DB.prepare(ARTICLES_DDL).run().catch(() => {});
  await env.DB.prepare(`CREATE UNIQUE INDEX IF NOT EXISTS uq_articles_slug_lang ON articles(slug, lang)`).run().catch(() => {});
  await env.DB.prepare(PRODUCTS_DDL).run().catch(() => {});
  await env.DB.prepare(`CREATE UNIQUE INDEX IF NOT EXISTS uq_products_slug_lang ON products(slug, lang)`).run().catch(() => {});
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS pages (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL, lang TEXT NOT NULL DEFAULT 'zh', title TEXT NOT NULL, content TEXT NOT NULL DEFAULT '', excerpt TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'draft', parent_slug TEXT NOT NULL DEFAULT '', sort_order INTEGER NOT NULL DEFAULT 0, meta_title TEXT NOT NULL DEFAULT '', meta_description TEXT NOT NULL DEFAULT '', keywords_short TEXT NOT NULL DEFAULT '', keywords_long TEXT NOT NULL DEFAULT '', noindex INTEGER NOT NULL DEFAULT 0, cover_image TEXT NOT NULL DEFAULT '', cover_alt TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')), UNIQUE(slug, lang))`).run().catch(() => {});
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL DEFAULT '')`).run().catch(() => {});
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS inquiries (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL DEFAULT '', company TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '', line TEXT NOT NULL DEFAULT '', services TEXT NOT NULL DEFAULT '', budget TEXT NOT NULL DEFAULT '', timeline TEXT NOT NULL DEFAULT '', message TEXT NOT NULL DEFAULT '', attachment_name TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'new', created_at TEXT NOT NULL DEFAULT (datetime('now')))`).run().catch(() => {});
  // Repair hand-built tables: add any expected column that is missing.
  // (CREATE TABLE IF NOT EXISTS above cannot fix a table that already
  // exists with the wrong columns.)
  await repairTable(env.DB, "articles", REPAIR_COLS.articles);
  await repairTable(env.DB, "products", REPAIR_COLS.products);
  await repairTable(env.DB, "pages", REPAIR_COLS.pages);
  await repairTable(env.DB, "inquiries", REPAIR_COLS.inquiries);
}
export async function seedD1IfEmpty(env) {
  if (!env?.DB) return;
  const s = createStore(env);
  // Seed articles/products only when the table is empty; afterwards backfill
  // any missing (slug, lang) rows (e.g. es/vi added in v2 on a v1 database).
  // Each row is attempted on its own: on the live D1 one bad row (a second
  // language blocked by the old UNIQUE(slug), a missing column) used to
  // abort the whole seed and leave every table empty. Skips are logged to
  // the Worker console instead of failing silently.
  async function seedKind(kind, rows) {
    const existing = await s.listAll(kind);
    // The `status` column was just repaired on this table: rows seeded while
    // it was missing got the 'draft' default. Re-publish seed rows that
    // should be published. This runs ONLY when the column was just added —
    // it never overwrites an admin's deliberate draft on a healthy DB.
    const statusFixed = (repairedColumns[kind] || []).includes("status");
    for (const r of rows) {
      try {
        const cur = existing.length === 0 ? null : await s.get(kind, r.slug, r.lang);
        if (!cur) await s.save(kind, r);
        else if (statusFixed && r.status === "published" && (!cur.status || cur.status === "draft")) await s.save(kind, r);
      } catch (e) {
        console.warn(`[seed] skipped ${kind} ${r.slug}/${r.lang}: ${e && e.message ? e.message : e}`);
      }
    }
  }
  await seedKind("articles", seedArticles);
  await seedKind("products", seedProducts);
  await seedKind("pages", seedPages);
}
// Merged runtime settings: config defaults + stored overrides.
export async function getSiteSettings(store) {
  const stored = await store.getAllSettings().catch(() => ({}));
  const site = { ...cfg, ...(stored.site || {}) };
  site.analytics = { ...cfg.analytics, ...((stored.site || {}).analytics || {}) };
  site.colours = { ...cfg.colours, ...((stored.site || {}).colours || {}) };
  site.sections = { ...cfg.sections, ...((stored.site || {}).sections || {}) };
  site.pricing = (stored.site && stored.site.pricing) || cfg.pricing;
  const nav = stored.nav || defaultNav;
  return { site, nav };
}
