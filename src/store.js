// Data layer: D1 on Cloudflare Workers, in-memory seed + optional file hooks locally.
// The Node server (src/server.js) injects file read/write hooks so local edits
// persist to data/db.json. On Workers, D1 is the store; without D1 it is in-memory.
import { seedArticles, seedProducts } from "./seed.js";
const FIELDS = ["slug","lang","title","content","excerpt","status","meta_title","meta_description","keywords_short","keywords_long","og_title","og_description","og_image","canonical_url","noindex","cover_image","cover_alt"];
const PRODUCT_FIELDS = [...FIELDS, "price_label", "contact_label"];
function freshDb() { return { articles: seedArticles.map((a, i) => ({ id: i + 1, ...a, noindex: 0, og_image: "", canonical_url: "", cover_image: "" })), products: seedProducts.map((a, i) => ({ id: i + 1, ...a, noindex: 0, og_image: "", canonical_url: "", cover_image: "" })) }; }
export function createStore(env, hooks = {}) {
  const d1 = env?.DB;
  let mem = null;
  async function load() {
    if (mem) return mem;
    if (hooks.readFile) { try { mem = JSON.parse(await hooks.readFile()); } catch { mem = freshDb(); await hooks.writeFile(JSON.stringify(mem, null, 2)); } }
    else mem = freshDb();
    return mem;
  }
  async function persist() { if (hooks.writeFile && mem) await hooks.writeFile(JSON.stringify(mem, null, 2)); }
  const table = (k) => k === "products" ? "products" : "articles";
  const fields = (k) => k === "products" ? PRODUCT_FIELDS : FIELDS;
  const row = (r) => r ? { ...r, noindex: !!r.noindex } : null;
  async function list(kind, lang, onlyPublished = true) {
    if (d1) { const { results } = await d1.prepare(`SELECT * FROM ${table(kind)} WHERE lang = ? ${onlyPublished ? "AND status='published'" : ""} ORDER BY id ASC`).bind(lang).all(); return (results || []).map(row); }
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
    if (d1) { const { results } = await d1.prepare(`SELECT * FROM ${table(kind)} ORDER BY lang, id`).all(); return (results || []).map(row); }
    const db = await load(); return [...db[kind]];
  }
  async function save(kind, data) {
    const f = fields(kind);
    if (d1) {
      if (data.id) { await d1.prepare(`UPDATE ${table(kind)} SET ${f.map(x => `${x} = ?`).join(", ")}, updated_at = datetime('now') WHERE id = ?`).bind(...f.map(x => x === "noindex" ? (data[x] ? 1 : 0) : (data[x] ?? "")), Number(data.id)).run(); return Number(data.id); }
      const r = await d1.prepare(`INSERT INTO ${table(kind)} (${f.join(", ")}) VALUES (${f.map(() => "?").join(", ")})`).bind(...f.map(x => x === "noindex" ? (data[x] ? 1 : 0) : (data[x] ?? ""))).run(); return r.meta.last_row_id;
    }
    const db = await load();
    if (data.id) { const i = db[kind].findIndex(r => r.id === Number(data.id)); if (i >= 0) db[kind][i] = { ...db[kind][i], ...data, id: Number(data.id), noindex: !!data.noindex }; }
    else { const id = Math.max(0, ...db[kind].map(r => r.id)) + 1; db[kind].push({ id, ...data, noindex: !!data.noindex }); data.id = id; }
    await persist(); return Number(data.id);
  }
  async function remove(kind, id) {
    if (d1) { await d1.prepare(`DELETE FROM ${table(kind)} WHERE id = ?`).bind(Number(id)).run(); return; }
    const db = await load(); db[kind] = db[kind].filter(r => r.id !== Number(id)); await persist();
  }
  return { list, get, getById, listAll, save, remove };
}
export async function seedD1IfEmpty(env) {
  if (!env?.DB) return;
  const s = createStore(env);
  if ((await s.listAll("articles")).length === 0) for (const a of seedArticles) await s.save("articles", a);
  if ((await s.listAll("products")).length === 0) for (const p of seedProducts) await s.save("products", p);
}
