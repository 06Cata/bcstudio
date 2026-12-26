import { Hono } from "hono";
import { getCookie, setCookie, deleteCookie } from "hono/cookie";
import { siteConfig as cfg } from "../config/site.js";
import { createStore, seedD1IfEmpty, ensureSchema, getSiteSettings } from "./store.js";
import { homePage, listPage, detailPage, pageDetail, contactFormHtml, adminLayout, editorPage, settingsPage, menuPage, inquiriesPage, layout } from "./views.js";
import { analyzeSeo } from "./seo.js";
import { LANGS, t } from "./i18n.js";
import { defaultNav, themeSets, presets } from "./content.js";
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
  let schemaReady = false;
  app.use("*", async (c, next) => {
    if (!schemaReady) {
      // v2.5 probe-first: on a healthy DB (migration 0002 applied, tables
      // seeded) ONE cheap COUNT query proves setup is done, and the full
      // ensureSchema + seed sequence (~50 sequential D1 statements: 7 DDL
      // + 4 PRAGMA repair probes + 3 listAll + 36 per-row gets) is skipped.
      // That sequence ran on EVERY request before (worker.js rebuilt the
      // app per fetch, resetting this flag) — the ~10s TTFB on live.
      // The full sequence still runs when the probe fails (tables missing)
      // or the tables are empty (fresh DB), so a fresh D1 still gets
      // created + seeded on first request. No D1 (local JSON dev) skips
      // it entirely.
      let healthy = false;
      if (env?.DB) {
        try {
          const row = await env.DB.prepare("SELECT (SELECT COUNT(*) FROM articles) AS a, (SELECT COUNT(*) FROM products) AS p, (SELECT COUNT(*) FROM pages) AS pg").first();
          healthy = !!row && row.a > 0 && row.p > 0 && row.pg > 0;
        } catch { healthy = false; }
      } else healthy = true;
      if (!healthy) { await ensureSchema(env).catch(() => {}); await seedD1IfEmpty(env).catch(() => {}); }
      schemaReady = true;
    }
    await next();
  });
  const settings = () => getSiteSettings(store);
  app.get("/", (c) => c.redirect(`/${cfg.defaultLang}`));
  app.get("/robots.txt", (c) => c.text(`User-agent: *\nAllow: /\nSitemap: ${siteUrl()}/sitemap.xml\n`, 200, { "Content-Type": "text/plain" }));
  app.get("/sitemap.xml", async (c) => {
    const st = await settings();
    const urls = [];
    for (const lang of LANGS) {
      urls.push(`/${lang}`, `/${lang}/articles`, `/${lang}/products`);
      for (const kind of ["articles", "products"]) for (const it of await store.list(kind, lang)) urls.push(`/${lang}/${kind}/${it.slug}`);
      for (const p of await store.list("pages", lang)) urls.push(`/${lang}/pages/${p.slug}`);
    }
    return c.text(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${siteUrl()}${u}</loc></url>`).join("")}</urlset>`, 200, { "Content-Type": "application/xml" });
  });
  app.get("/uploads/:file", async (c) => {
    if (!hooks.readUpload) return c.text("Uploads need local disk or R2 (see README)", 404);
    const buf = await hooks.readUpload(c.req.param("file")); if (!buf) return c.text("Not found", 404);
    return new Response(buf, { headers: { "Content-Type": "image/jpeg" } });
  });
  for (const L of LANGS) {
    app.get(`/${L}`, async (c) => { const st = await settings(); return c.html(homePage(L, st, st.nav, await store.list("articles", L), await store.list("products", L), c.req.path)); });
    app.get(`/${L}/articles`, async (c) => { const st = await settings(); return c.html(listPage(L, st, st.nav, "articles", await store.list("articles", L), c.req.path)); });
    app.get(`/${L}/products`, async (c) => { const st = await settings(); return c.html(listPage(L, st, st.nav, "products", await store.list("products", L), c.req.path)); });
    app.get(`/${L}/articles/:slug`, async (c) => { const st = await settings(); const it = await store.get("articles", c.req.param("slug"), L); if (!it || it.status !== "published") return c.notFound(); return c.html(detailPage(L, st, st.nav, "articles", it, c.req.path)); });
    app.get(`/${L}/products/:slug`, async (c) => { const st = await settings(); const it = await store.get("products", c.req.param("slug"), L); if (!it || it.status !== "published") return c.notFound(); return c.html(detailPage(L, st, st.nav, "products", it, c.req.path)); });
    app.get(`/${L}/pages/:slug`, async (c) => {
      const st = await settings();
      const it = await store.get("pages", c.req.param("slug"), L);
      if (!it || it.status !== "published") return c.notFound();
      const parent = it.parent_slug ? await store.get("pages", it.parent_slug, L) : null;
      return c.html(pageDetail(L, st, st.nav, it, parent, c.req.path));
    });
    app.post(`/${L}/contact`, async (c) => {
      const st = await settings();
      const body = await c.req.parseBody();
      const services = Array.isArray(body.services) ? body.services.join("、") : (body.services || "");
      const file = body.attachment;
      let attachmentName = "";
      if (file && typeof file === "object" && file.name) {
        attachmentName = String(file.name);
        if (hooks.saveUpload) { try { const buf = Buffer.from(await file.arrayBuffer()); await hooks.saveUpload(`${Date.now()}-${attachmentName.replace(/[^a-zA-Z0-9._-]/g, "_")}`, buf); } catch { /* Workers: no local disk — keep the name only */ } }
      }
      await store.addInquiry({ name: body.name, company: "", email: body.email, phone: body.phone, line: body.line, services, budget: body.budget, timeline: body.timeline, message: body.message, attachment_name: attachmentName });
      const ok = layout(L, st, st.nav, { title: t(L, "formSent"), description: "", path: `/${L}`, conversion: true, body: `<section><div class="wrap"><h1 class="display">${t(L, "formSent")}</h1><p><a href="/${L}">${t(L, "back")}</a></p></div></section>` });
      return c.html(ok);
    });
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
  const dash = (kind, items) => {
    const label = kind === "articles" ? "文章" : kind === "products" ? "產品" : "頁面";
    const en = kind.toUpperCase();
    return adminLayout(label, `<h1 class="display">${label} ${en}</h1><p><a class="btn" href="/admin/${kind}/new">＋ 新增</a></p><form method="post" action="/admin/logout" style="display:inline"><button>登出</button></form><table><tr><th>標題</th><th>語系</th><th>Slug</th>${kind === "pages" ? "<th>上層</th><th>排序</th>" : ""}<th>狀態</th><th></th></tr>${items.map(it => `<tr><td>${it.title}</td><td>${it.lang}</td><td>${it.slug}</td>${kind === "pages" ? `<td>${it.parent_slug || "—"}</td><td>${it.sort_order ?? 0}</td>` : ""}<td>${it.status}</td><td><a href="/admin/${kind}/${it.id}/edit">編輯</a> · <form method="post" action="/admin/${kind}/${it.id}/delete" style="display:inline" onsubmit="return confirm('確定刪除？')"><button>刪除</button></form></td></tr>`).join("")}</table>`);
  };
  for (const kind of ["articles", "products", "pages"]) {
    app.get(`/admin/${kind}`, async (c) => { const r = await requireAuth(c); if (r) return r; return c.html(dash(kind, await store.listAll(kind))); });
    app.get(`/admin/${kind}/new`, async (c) => { const r = await requireAuth(c); if (r) return r; return c.html(editorPage(kind, { status: "published", lang: "zh" }, kind === "pages" ? await store.listAll("pages") : [])); });
    app.get(`/admin/${kind}/:id/edit`, async (c) => { const r = await requireAuth(c); if (r) return r; const it = await store.getById(kind, c.req.param("id")); if (!it) return c.notFound(); return c.html(editorPage(kind, it, kind === "pages" ? await store.listAll("pages") : [])); });
    app.post(`/admin/${kind}/save`, async (c) => {
      const r = await requireAuth(c); if (r) return r;
      const body = await c.req.parseBody();
      const data = {}; for (const k of ["slug", "lang", "title", "excerpt", "content", "status", "parent_slug", "meta_title", "meta_description", "keywords_short", "keywords_long", "og_title", "og_description", "og_image", "canonical_url", "cover_image", "cover_alt", "price_label", "contact_label"]) data[k] = typeof body[k] === "string" ? body[k] : "";
      data.sort_order = Number(body.sort_order || 0);
      data.noindex = body.noindex ? 1 : 0; if (body.id) data.id = Number(body.id);
      if (!data.slug) data.slug = (data.title || "untitled").toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-").replace(/^-|-$/g, "") || "untitled";
      const file = body.cover_file;
      if (file && typeof file === "object" && file.name && hooks.saveUpload) {
        try { const buf = Buffer.from(await file.arrayBuffer()); const name = `${Date.now()}-${String(file.name).replace(/[^a-zA-Z0-9._-]/g, "_")}`; await hooks.saveUpload(name, buf); data.cover_image = `/uploads/${name}`; } catch { /* Workers: no local disk — keep URL field as-is */ }
      }
      await store.save(kind, data); return c.redirect(`/admin/${kind}`);
    });
    app.post(`/admin/${kind}/:id/delete`, async (c) => { const r = await requireAuth(c); if (r) return r; await store.remove(kind, c.req.param("id")); return c.redirect(`/admin/${kind}`); });
  }
  // ── Settings ──
  app.get("/admin/settings", async (c) => { const r = await requireAuth(c); if (r) return r; return c.html(settingsPage(await settings())); });
  app.post("/admin/settings/save", async (c) => {
    const r = await requireAuth(c); if (r) return r;
    const body = await c.req.parseBody();
    const st = await settings();
    const site = { ...st.site };
    for (const k of ["name", "shortName", "contactEmail", "contactLine", "contactPhone", "taglineZh", "taglineEn", "taglineEs", "taglineVi", "themePreset"]) if (typeof body[k] === "string") site[k] = body[k];
    site.social = { instagram: body.instagram || "", threads: body.threads || "", youtube: body.youtube || "" };
    // If the theme preset changed, apply the theme's colours; otherwise
    // keep the manually edited colour fields (they are pre-filled).
    const theme = themeSets.find(x => x.id === body.themePreset);
    if (theme && body.themePreset !== st.site.themePreset) site.colours = { ...theme.colours };
    else site.colours = { cream: body.cream || site.colours.cream, ink: body.ink || site.colours.ink, paper: body.paper || site.colours.paper, accent: body.accent || site.colours.accent, muted: body.muted || site.colours.muted };
    site.sections = {}; for (const k of ["services", "advantages", "work", "pricing", "processSection", "articles", "products", "contactForm"]) site.sections[k] = !!body[`section_${k}`];
    site.analytics = { ga4Id: body.ga4Id || "", gtmId: body.gtmId || "", googleAdsId: body.googleAdsId || "", googleAdsConversionLabel: body.googleAdsConversionLabel || "", searchConsoleVerification: body.searchConsoleVerification || "", loadInPreview: false };
    await store.setSetting("site", site);
    return c.redirect("/admin/settings");
  });
  app.post("/admin/settings/preset", async (c) => {
    const r = await requireAuth(c); if (r) return r;
    const body = await c.req.parseBody();
    const p = presets.find(x => x.id === body.preset); if (!p) return c.redirect("/admin/settings");
    const st = await settings();
    const theme = themeSets.find(x => x.id === p.theme);
    const site = { ...st.site, themePreset: p.theme, colours: theme ? { ...theme.colours } : st.site.colours };
    await store.setSetting("site", site);
    return c.redirect("/admin/settings");
  });
  app.get("/admin/settings/export", async (c) => {
    const r = await requireAuth(c); if (r) return r;
    const all = await store.getAllSettings();
    return new Response(JSON.stringify(all, null, 2), { headers: { "Content-Type": "application/json", "Content-Disposition": 'attachment; filename="bc-studio-settings.json"' } });
  });
  app.post("/admin/settings/import", async (c) => {
    const r = await requireAuth(c); if (r) return r;
    const body = await c.req.parseBody();
    const file = body.settings_file;
    try {
      const text = file && typeof file === "object" && file.name ? await file.text() : (typeof body.settings_json === "string" ? body.settings_json : "");
      const data = JSON.parse(text);
      if (data.site) await store.setSetting("site", data.site);
      if (data.nav) await store.setSetting("nav", data.nav);
    } catch { return c.html(adminLayout("設定", `<p style="color:#C8371F;font-weight:800">匯入失敗：不是有效的設定 JSON。</p><p><a href="/admin/settings">回設定</a></p>`), 400); }
    return c.redirect("/admin/settings");
  });
  // ── Menu editor ──
  app.get("/admin/menu", async (c) => { const r = await requireAuth(c); if (r) return r; const st = await settings(); return c.html(menuPage(st.nav)); });
  const rebuildNav = (body) => {
    const count = Number(body.count || 0);
    const flat = [];
    for (let i = 0; i < count; i++) {
      if (!body[`id_${i}`]) continue;
      flat.push({ id: body[`id_${i}`], targetType: body[`targetType_${i}`] || "section", target: body[`target_${i}`] || "", sort: Number(body[`sort_${i}`] || 0), visible: !!body[`visible_${i}`], label: { zh: body[`label_${i}_zh`] || "", en: body[`label_${i}_en`] || "", es: body[`label_${i}_es`] || "", vi: body[`label_${i}_vi`] || "" }, _parent: null });
    }
    // Parentage is stored in the original nav; rebuild it from the stored
    // structure by matching ids against the previous nav (kept in `prev`).
    return flat;
  };
  app.post("/admin/menu/save", async (c) => {
    const r = await requireAuth(c); if (r) return r;
    const body = await c.req.parseBody();
    const st = await settings();
    const prev = st.nav;
    const flat = rebuildNav(body);
    const prevChildren = {};
    const walkPrev = (items, parentId) => { for (const it of items || []) { prevChildren[it.id] = parentId; if (it.children) walkPrev(it.children, it.id); } };
    walkPrev(prev, null);
    const byId = {};
    for (const it of flat) byId[it.id] = { ...it, children: [] };
    if (typeof body.new_label_zh === "string" && body.new_label_zh.trim()) {
      const id = `nav-custom-${Date.now()}`;
      byId[id] = { id, targetType: body.new_targetType || "section", target: body.new_target || "", sort: 99, visible: true, label: { zh: body.new_label_zh, en: body.new_label_en || body.new_label_zh, es: body.new_label_es || body.new_label_en || body.new_label_zh, vi: body.new_label_vi || body.new_label_en || body.new_label_zh }, children: [] };
      prevChildren[id] = body.new_parent || null;
      flat.push(byId[id]);
    }
    const roots = [];
    for (const it of flat) {
      const parentId = prevChildren[it.id];
      if (parentId && byId[parentId] && parentId !== it.id) byId[parentId].children.push(byId[it.id]);
      else roots.push(byId[it.id]);
    }
    const sortAll = (items) => { items.sort((a, b) => (a.sort || 0) - (b.sort || 0)); for (const it of items) sortAll(it.children || []); };
    sortAll(roots);
    await store.setSetting("nav", roots.length ? roots : defaultNav);
    return c.redirect("/admin/menu");
  });
  app.post("/admin/menu/delete", async (c) => {
    const r = await requireAuth(c); if (r) return r;
    const body = await c.req.parseBody();
    const st = await settings();
    const drop = (items) => (items || []).filter(it => it.id !== body.delete).map(it => ({ ...it, children: drop(it.children) }));
    await store.setSetting("nav", drop(st.nav));
    return c.redirect("/admin/menu");
  });
  // ── Inquiries ──
  app.get("/admin/inquiries", async (c) => { const r = await requireAuth(c); if (r) return r; return c.html(inquiriesPage(await store.listInquiries())); });
  app.post("/admin/inquiries/:id/handled", async (c) => { const r = await requireAuth(c); if (r) return r; await store.updateInquiry(c.req.param("id"), "handled"); return c.redirect("/admin/inquiries"); });
  app.post("/admin/inquiries/:id/delete", async (c) => { const r = await requireAuth(c); if (r) return r; await store.removeInquiry(c.req.param("id")); return c.redirect("/admin/inquiries"); });
  app.post("/admin/api/seo-analyze", async (c) => { const r = await requireAuth(c); if (r) return r; const body = await c.req.json().catch(() => ({})); return c.json(analyzeSeo(body)); });
  return app;
}
export default makeApp;
