import { Hono } from "hono";
import { getCookie, setCookie, deleteCookie } from "hono/cookie";
import { siteConfig as cfg } from "../config/site.js";
import { createStore, seedD1IfEmpty } from "./store.js";
import { homePage, listPage, detailPage, adminLayout, editorPage } from "./views.js";
import { analyzeSeo } from "./seo.js";
const getEnv = (env, k) => (env && env[k]) || (typeof process !== "undefined" ? process.env[k] : "") || "";
async function sha256Hex(s) { const buf = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join(""); }
export function makeApp(env = {}, hooks = {}) {
  const app = new Hono();
  const store = createStore(env, hooks.store);
  const adminUser = getEnv(env, "ADMIN_USER") || "admin";
  const adminPass = getEnv(env, "ADMIN_PASSWORD") || "change-me-please";
  const secret = getEnv(env, "SESSION_SECRET") || "dev-secret-change-me";
  const siteUrl = () => (getEnv(env, "SITE_URL") || "http://localhost:8787").replace(/\/$/, "");
  const tokenFor = () => sha256Hex(`${adminUser}:${adminPass}:${secret}`);
  const authed = async (c) => getCookie(c, "studio_session") === (await tokenFor());
  app.use("*", async (c, next) => { await seedD1IfEmpty(env).catch(() => {}); await next(); });
  app.get("/", (c) => c.redirect(`/${cfg.defaultLang}`));
  app.get("/robots.txt", (c) => c.text(`User-agent: *\nAllow: /\nSitemap: ${siteUrl()}/sitemap.xml\n`, 200, { "Content-Type": "text/plain" }));
  app.get("/sitemap.xml", async (c) => {
    const urls = [`/${cfg.defaultLang}`, "/zh/articles", "/en/articles", "/zh/products", "/en/products"];
    for (const lang of ["zh", "en"]) for (const kind of ["articles", "products"]) for (const it of await store.list(kind, lang)) urls.push(`/${lang}/${kind}/${it.slug}`);
    return c.text(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${siteUrl()}${u}</loc></url>`).join("")}</urlset>`, 200, { "Content-Type": "application/xml" });
  });
  app.get("/uploads/:file", async (c) => {
    if (!hooks.readUpload) return c.text("Uploads need local disk or R2 (see README)", 404);
    const buf = await hooks.readUpload(c.req.param("file")); if (!buf) return c.text("Not found", 404);
    return new Response(buf, { headers: { "Content-Type": "image/jpeg" } });
  });
  for (const L of ["zh", "en"]) {
    app.get(`/${L}`, async (c) => c.html(homePage(L, await store.list("articles", L), await store.list("products", L))));
    app.get(`/${L}/articles`, async (c) => c.html(listPage(L, "articles", await store.list("articles", L))));
    app.get(`/${L}/products`, async (c) => c.html(listPage(L, "products", await store.list("products", L))));
    app.get(`/${L}/articles/:slug`, async (c) => { const it = await store.get("articles", c.req.param("slug"), L); if (!it || it.status !== "published") return c.notFound(); return c.html(detailPage(L, "articles", it)); });
    app.get(`/${L}/products/:slug`, async (c) => { const it = await store.get("products", c.req.param("slug"), L); if (!it || it.status !== "published") return c.notFound(); return c.html(detailPage(L, "products", it)); });
  }
  app.get("/admin", async (c) => (await authed(c)) ? c.redirect("/admin/articles") : c.redirect("/admin/login"));
  app.get("/admin/login", (c) => c.html(adminLayout("登入", `<h1 class="display">ADMIN LOGIN</h1><form method="post" action="/admin/login"><label>帳號<input name="username"></label><label>密碼<input type="password" name="password"></label><button>登入</button></form><p class="small">預設帳號密碼見 .env.example（本機）或 Cloudflare Secrets。請務必先改掉。</p>`)));
  app.post("/admin/login", async (c) => {
    const body = await c.req.parseBody();
    if (body.username === adminUser && body.password === adminPass) { setCookie(c, "studio_session", await tokenFor(), { httpOnly: true, path: "/", maxAge: 60 * 60 * 8, sameSite: "Lax" }); return c.redirect("/admin/articles"); }
    return c.html(adminLayout("登入", `<p style="color:#C8371F;font-weight:800">帳號或密碼錯誤。</p><p><a href="/admin/login">再試一次</a></p>`), 401);
  });
  app.post("/admin/logout", (c) => { deleteCookie(c, "studio_session", { path: "/" }); return c.redirect("/admin/login"); });
  const requireAuth = async (c) => { if (!(await authed(c))) { return c.redirect("/admin/login"); } return null; };
  const dash = (kind, items) => adminLayout(kind === "articles" ? "文章" : "產品", `<h1 class="display">${kind === "articles" ? "文章 ARTICLES" : "產品 PRODUCTS"}</h1><p><a class="btn" href="/admin/${kind}/new">＋ 新增</a></p><form method="post" action="/admin/logout" style="display:inline"><button>登出</button></form><table><tr><th>標題</th><th>語系</th><th>Slug</th><th>狀態</th><th></th></tr>${items.map(it => `<tr><td>${it.title}</td><td>${it.lang}</td><td>${it.slug}</td><td>${it.status}</td><td><a href="/admin/${kind}/${it.id}/edit">編輯</a> · <form method="post" action="/admin/${kind}/${it.id}/delete" style="display:inline" onsubmit="return confirm('確定刪除？')"><button>刪除</button></form></td></tr>`).join("")}</table>`);
  app.get("/admin/articles", async (c) => { const r = await requireAuth(c); if (r) return r; return c.html(dash("articles", await store.listAll("articles"))); });
  app.get("/admin/products", async (c) => { const r = await requireAuth(c); if (r) return r; return c.html(dash("products", await store.listAll("products"))); });
  app.get("/admin/:kind/new", async (c) => { const r = await requireAuth(c); if (r) return r; return c.html(editorPage(c.req.param("kind"), { status: "published", lang: "zh" })); });
  app.get("/admin/:kind/:id/edit", async (c) => { const r = await requireAuth(c); if (r) return r; const it = await store.getById(c.req.param("kind"), c.req.param("id")); if (!it) return c.notFound(); return c.html(editorPage(c.req.param("kind"), it)); });
  app.post("/admin/:kind/save", async (c) => {
    const r = await requireAuth(c); if (r) return r;
    const kind = c.req.param("kind"); const body = await c.req.parseBody();
    const data = {}; for (const k of ["slug", "lang", "title", "excerpt", "content", "status", "meta_title", "meta_description", "keywords_short", "keywords_long", "og_title", "og_description", "og_image", "canonical_url", "cover_image", "cover_alt", "price_label", "contact_label"]) data[k] = typeof body[k] === "string" ? body[k] : "";
    data.noindex = body.noindex ? 1 : 0; if (body.id) data.id = Number(body.id);
    if (!data.slug) data.slug = (data.title || "untitled").toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-").replace(/^-|-$/g, "") || "untitled";
    const file = body.cover_file;
    if (file && typeof file === "object" && file.name && hooks.saveUpload) {
      try { const buf = Buffer.from(await file.arrayBuffer()); const name = `${Date.now()}-${String(file.name).replace(/[^a-zA-Z0-9._-]/g, "_")}`; await hooks.saveUpload(name, buf); data.cover_image = `/uploads/${name}`; } catch { /* Workers: no local disk — keep URL field as-is */ }
    }
    await store.save(kind, data); return c.redirect(`/admin/${kind}`);
  });
  app.post("/admin/:kind/:id/delete", async (c) => { const r = await requireAuth(c); if (r) return r; await store.remove(c.req.param("kind"), c.req.param("id")); return c.redirect(`/admin/${c.req.param("kind")}`); });
  app.post("/admin/api/seo-analyze", async (c) => { const r = await requireAuth(c); if (r) return r; const body = await c.req.json().catch(() => ({})); return c.json(analyzeSeo(body)); });
  return app;
}
export default makeApp;
