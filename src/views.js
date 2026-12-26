import { siteConfig as cfg } from "../config/site.js";
import { CSS } from "./styles.js";
import { t, LANGS, LANG_NAMES, HTML_LANG } from "./i18n.js";
import { metaTags, jsonLdArticle, jsonLdProduct } from "./seo.js";
import { serviceGroups, services, advantages, processSteps, faqs, portfolio } from "./content.js";
import { pick } from "./content.js";

export const esc = (s = "") => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export function mdToHtml(md = "") {
  const lines = String(md).split("\n"); let out = "", inList = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith("## ")) { if (inList) { out += "</ul>"; inList = false; } out += `<h2>${esc(line.slice(3))}</h2>`; }
    else if (line.startsWith("### ")) { out += `<h3>${esc(line.slice(4))}</h3>`; }
    else if (line.startsWith("- ")) { if (!inList) { out += "<ul>"; inList = true; } out += `<li>${esc(line.slice(2))}</li>`; }
    else if (!line) { if (inList) { out += "</ul>"; inList = false; } }
    else { if (inList) { out += "</ul>"; inList = false; } out += `<p>${esc(line)}</p>`; }
  }
  if (inList) out += "</ul>"; return out;
}
// ── Google tracking (admin Settings → Google 追蹤). Empty by default;
// tags only render when the matching ID is filled in. No LLM, no API key.
const cleanId = (s = "") => String(s).replace(/[^A-Za-z0-9\-_]/g, "").slice(0, 64);
export function analyticsHead(a = {}) {
  const ga4 = cleanId(a.ga4Id), gtm = cleanId(a.gtmId), ads = cleanId(a.googleAdsId), sc = cleanId(a.searchConsoleVerification);
  let out = "";
  if (sc) out += `<meta name="google-site-verification" content="${esc(sc)}">`;
  if (gtm) out += `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${esc(gtm)}');</script>`;
  if (ga4 || ads) {
    const first = ga4 || ads;
    out += `<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(first)}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());${ga4 ? `gtag('config','${esc(ga4)}');` : ""}${ads ? `gtag('config','${esc(ads)}');` : ""}</script>`;
  }
  return out;
}
export function analyticsBody(a = {}) {
  const gtm = cleanId(a.gtmId);
  return gtm ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${esc(gtm)}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>` : "";
}
export function adsConversionScript(a = {}) {
  const ads = cleanId(a.googleAdsId), label = cleanId(a.googleAdsConversionLabel);
  if (!ads || !label) return "";
  return `<script>gtag('event','conversion',{'send_to':'${esc(ads)}/${esc(label)}'});</script>`;
}
const langPath = (lang, path) => {
  const parts = String(path || `/${lang}`).split("/");
  if (LANGS.includes(parts[1])) parts[1] = lang; else parts.splice(1, 0, lang);
  return parts.join("/") || `/${lang}`;
};
function navHref(lang, item) {
  if (item.targetType === "external") return item.target || "#";
  if (item.targetType === "page") return `/${lang}/pages/${item.target}`;
  if (item.targetType === "articles") return `/${lang}/articles`;
  if (item.targetType === "products") return `/${lang}/products`;
  if (item.targetType === "services") return item.target ? `/${lang}#services-${item.target}` : `/${lang}#services`;
  return `/${lang}#${item.target || ""}`;
}
function navHtml(lang, nav) {
  const vis = (items) => (items || []).filter(i => i.visible !== false).sort((a, b) => (a.sort || 0) - (b.sort || 0));
  return vis(nav).map(it => {
    const kids = vis(it.children);
    const label = esc(pick(it.label, lang));
    if (!kids.length) return `<a href="${esc(navHref(lang, it))}">${label}</a>`;
    return `<span class="drop"><a href="${esc(navHref(lang, it))}">${label} ▾</a><span class="dropmenu">${kids.map(k => `<a href="${esc(navHref(lang, k))}">${esc(pick(k.label, lang))}</a>`).join("")}</span></span>`;
  }).join("");
}
function contactLine(site, lang) {
  const bits = [];
  if (site.contactEmail) bits.push(`Email: <a href="mailto:${esc(site.contactEmail)}">${esc(site.contactEmail)}</a>`);
  if (site.contactLine) bits.push(`LINE: ${esc(site.contactLine)}`);
  if (site.contactPhone) bits.push(esc(site.contactPhone));
  return bits.length ? bits.join(" · ") : `<span class="small">${esc(t(lang, "contactPending"))}</span>`;
}
export function layout(lang, settings, nav, { title, description, keywords, og, canonical, noindex, jsonLd, body, path, conversion = false }) {
  const site = settings.site;
  const c = site.colours || cfg.colours;
  const css = CSS.replace(/--cream:#F2EFE9/g, `--cream:${c.cream}`).replace(/--ink:#111/g, `--ink:${c.ink}`).replace(/--paper:#FBF9F4/g, `--paper:${c.paper}`).replace(/--accent:#C8371F/g, `--accent:${c.accent}`).replace(/--muted:#6B665E/g, `--muted:${c.muted}`);
  const siteUrl = (typeof process !== "undefined" ? process.env.SITE_URL : "") || "";
  const a = site.analytics || {};
  return `<!doctype html><html lang="${HTML_LANG[lang] || "en"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${metaTags({ title, description, keywords, ogTitle: og?.title, ogDescription: og?.description, ogImage: og?.image, canonical, noindex, siteUrl })}${analyticsHead(a)}<style>${css}</style>${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ""}</head><body>${analyticsBody(a)}
<header><div class="wrap"><a class="logo" href="/${lang}">${esc(site.name)}</a><nav>${navHtml(lang, nav)}</nav><span class="langswitch">${LANGS.map(l => `<a class="${l === lang ? "on" : ""}" href="${esc(langPath(l, path || `/${lang}`))}">${LANG_NAMES[l]}</a>`).join("")}</span><a class="adminbtn" href="/admin">${esc(t(lang, "admin"))}</a></div></header>
<main>${body}</main>
<footer id="contact"><div class="wrap"><h2 class="display">${t(lang, "touch")}</h2><p>${contactLine(site, lang)}</p><p class="small">${esc(site.name)} — ${esc(pick({ zh: site.descriptionZh, en: site.descriptionEn, es: site.descriptionEs, vi: site.descriptionVi }, lang))}</p><p class="small"><a href="/admin">Admin</a> · <a href="/sitemap.xml">Sitemap</a></p></div></footer>${conversion ? adsConversionScript(a) : ""}</body></html>`;
}
const svc = (id) => services.find(s => s.id === id);
function serviceGroupCards(lang) {
  return serviceGroups.map((g, i) => {
    const cats = g.categoryIds.map(svc).filter(Boolean);
    return `<article class="card stagger${i % 3}" id="services-${g.id}"><div class="num">${String(i + 1).padStart(2, "0")}</div><h3>${esc(pick(g.title, lang))}</h3><p>${esc(pick(g.body, lang))}</p><ul>${cats.flatMap(c => (c.items[lang] || c.items.en)).map(x => `<li>${esc(x)}</li>`).join("")}</ul>${cats.flatMap(c => (c.priceLines[lang] || c.priceLines.en || [])).map(x => `<p class="small"><strong>${esc(x)}</strong></p>`).join("")}</article>`;
  }).join("");
}
function serviceDetailCards(lang) {
  return services.map((s, i) => `<article class="card stagger${i % 3}"><h3>${esc(pick(s.title, lang))}</h3><p>${esc(pick(s.body, lang))}</p><ul>${(s.items[lang] || s.items.en).map(x => `<li>${esc(x)}</li>`).join("")}</ul>${(s.priceLines[lang] || s.priceLines.en || []).map(x => `<p class="small"><strong>${esc(x)}</strong></p>`).join("")}${(s.faqs || []).map(f => `<details><summary>${esc(pick(f.q, lang))}</summary><p class="small">${esc(pick(f.a, lang))}</p></details>`).join("")}</article>`).join("");
}
export function homePage(lang, settings, nav, articles, products, path) {
  const site = settings.site;
  const s = site.sections || {};
  const pricing = site.pricing || cfg.pricing;
  const body = `
<section class="hero"><div class="wrap"><div class="kicker">${t(lang, "heroKicker")}</div><h1 class="display">${t(lang, "heroLine1")}<br>${t(lang, "heroLine2")}</h1><p class="sub">${t(lang, "heroSub")}</p><p class="small">${t(lang, "heroLine")}</p><p><a class="btn" href="/${lang}#contact">${t(lang, "ctaStart")}</a><a class="btn ghost" href="/${lang}#services">${t(lang, "ctaServices")}</a></p></div></section>
${s.services ? `<section id="services" class="rule-dash"><div class="wrap"><h2 class="display">${t(lang, "ourService")}</h2><div class="grid3">${serviceGroupCards(lang)}</div><div class="grid3">${serviceDetailCards(lang)}</div></div></section>` : ""}
${s.advantages ? `<section id="advantages" class="rule-dot"><div class="wrap"><h2 class="display">${t(lang, "advantagesTitle")}</h2><div class="grid3">${advantages.map((a, i) => `<article class="card stagger${i % 3}"><h3>${esc(pick(a.title, lang))}</h3><p>${esc(pick(a.body, lang))}</p></article>`).join("")}</div></div></section>` : ""}
${s.work ? `<section id="work" class="black rule-thick"><div class="wrap"><h2 class="display">${t(lang, "portfolio")}</h2><p class="small">${esc(t(lang, "casesPending"))}</p><div class="grid3">${portfolio.map((p, i) => `<article class="card stagger${i % 3}"><div class="num">${String(i + 1).padStart(2, "0")}</div><h3>${esc(pick(p.title, lang))}</h3><p class="small">${esc(pick(p.cat, lang))}</p></article>`).join("")}</div></div></section>` : ""}
${s.pricing || s.processSection ? `<section id="pricing" class="rule-dash"><div class="wrap"><h2 class="display">${t(lang, "pricingTitle")}</h2>
${s.pricing ? `<div class="grid2">${pricing.map((p, i) => `<div class="card stagger${i % 2}"><h3>${esc(pick({ zh: p.nameZh, en: p.nameEn, es: p.nameEs, vi: p.nameVi }, lang))}</h3><div class="price">${esc(pick({ zh: p.priceZh, en: p.priceEn, es: p.priceEs, vi: p.priceVi }, lang))}<span style="font-size:16px">${esc(pick({ zh: p.unitZh, en: p.unitEn, es: p.unitEs, vi: p.unitVi }, lang))}</span></div><ul>${(pick({ zh: p.pointsZh, en: p.pointsEn, es: p.pointsEs, vi: p.pointsVi }, lang)).map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`).join("")}</div><p class="small">${t(lang, "priceNote")}</p>` : ""}
${s.processSection ? `<h3>${t(lang, "processTitle")}</h3><div class="grid3">${processSteps.map(st => `<div class="card"><h3>${esc(pick(st.title, lang))}</h3><p class="small">${esc(pick(st.body, lang))}</p></div>`).join("")}</div><h3>${t(lang, "faq")}</h3>${faqs.map(f => `<details><summary>${esc(pick(f.q, lang))}</summary><p class="small">${esc(pick(f.a, lang))}</p></details>`).join("")}` : ""}
</div></section>` : ""}
${s.articles ? `<section class="rule-dot"><div class="wrap"><h2 class="display">${t(lang, "showcase")}</h2><div class="grid3">${articles.slice(0, 3).map(a => `<article class="card"><p class="small">${t(lang, "articles")}</p><h3>${esc(a.title)}</h3><p class="small">${esc(a.excerpt)}</p><p><a href="/${lang}/articles/${esc(a.slug)}">${t(lang, "readMore")}</a></p></article>`).join("")}</div></div></section>` : ""}
${s.products ? `<section class="rule-dash"><div class="wrap"><h2 class="display">${t(lang, "design")}</h2><div class="grid3">${products.map(p => `<article class="card"><h3>${esc(p.title)}</h3><p class="small">${esc(p.excerpt)}</p><p><strong>${esc(p.price_label || "")}</strong> · ${t(lang, "showcaseOnly")}</p><p><a href="/${lang}/products/${esc(p.slug)}">${t(lang, "readMore")}</a></p></article>`).join("")}</div></div></section>` : ""}
${s.contactForm ? `<section id="contact-form" class="black"><div class="wrap"><h2 class="display">${t(lang, "contactForm")}</h2>${contactFormHtml(lang)}</div></section>` : ""}`;
  return layout(lang, settings, nav, { title: `${site.name} — ${pick({ zh: site.taglineZh, en: site.taglineEn, es: site.taglineEs, vi: site.taglineVi }, lang)}`, description: pick({ zh: site.descriptionZh, en: site.descriptionEn, es: site.descriptionEs, vi: site.descriptionVi }, lang), keywords: lang === "zh" ? "BC Studio, 工作室, 官網, 品牌設計, AI 流程" : "BC Studio, studio, website, brand design, AI workflow", path, body });
}
export function contactFormHtml(lang, sent = false) {
  if (sent) return `<p><strong>${t(lang, "formSent")}</strong></p>`;
  const opts = services.map(s => `<label class="check"><input type="checkbox" name="services" value="${esc(pick(s.title, lang))}" style="width:auto"> ${esc(pick(s.title, lang))}</label>`).join("");
  return `<form method="post" action="/${lang}/contact" enctype="multipart/form-data">
<label>${t(lang, "formName")}<input name="name" required></label>
<label>${t(lang, "formEmail")}<input name="email" type="email" required></label>
<label>${t(lang, "formPhone")}<input name="phone"></label>
<label>LINE<input name="line"></label>
<fieldset><legend>${t(lang, "formServices")}</legend>${opts}</fieldset>
<label>${t(lang, "formBudget")}<input name="budget" placeholder="NT$"></label>
<label>${t(lang, "formTimeline")}<input name="timeline"></label>
<label>${t(lang, "formMessage")}<textarea name="message" rows="5"></textarea></label>
<label>${t(lang, "formAttachment")}<input type="file" name="attachment"></label>
<button type="submit">${t(lang, "formSubmit")}</button></form>`;
}
export function listPage(lang, settings, nav, kind, items, path) {
  const isArt = kind === "articles";
  const body = `<section><div class="wrap"><h1 class="display">${t(lang, isArt ? "articles" : "products")}</h1><div class="grid3">${items.map(it => `<article class="card"><h3>${esc(it.title)}</h3><p class="small">${esc(it.excerpt)}</p>${it.price_label ? `<p><strong>${esc(it.price_label)}</strong> · ${t(lang, "showcaseOnly")}</p>` : ""}<p><a href="/${lang}/${kind}/${esc(it.slug)}">${t(lang, "readMore")}</a></p></article>`).join("") || `<p>${lang === "zh" ? "尚無內容。" : lang === "es" ? "Aún no hay contenido." : lang === "vi" ? "Chưa có nội dung." : "Nothing here yet."}</p>`}</div></div></section>`;
  return layout(lang, settings, nav, { title: `${t(lang, isArt ? "articles" : "products")} — ${settings.site.name}`, description: pick({ zh: settings.site.descriptionZh, en: settings.site.descriptionEn, es: settings.site.descriptionEs, vi: settings.site.descriptionVi }, lang), path, body });
}
export function detailPage(lang, settings, nav, kind, item, path) {
  const isArt = kind === "articles";
  const siteUrl = (typeof process !== "undefined" ? process.env.SITE_URL : "") || "";
  const jsonLd = isArt ? jsonLdArticle({ title: item.title, description: item.meta_description || item.excerpt, slug: item.slug, lang, siteUrl }) : jsonLdProduct({ title: item.title, description: item.meta_description || item.excerpt, slug: item.slug, lang, siteUrl, priceLabel: item.price_label });
  const body = `<section><div class="wrap"><p><a href="/${lang}/${kind}">${t(lang, "back")}</a></p><h1 class="display" style="font-size:clamp(36px,6vw,64px)">${esc(item.title)}</h1><p>${esc(item.excerpt)}</p>${item.cover_alt ? `<p class="small">Image: ${esc(item.cover_alt)}</p>` : ""}<div>${mdToHtml(item.content)}</div>${!isArt ? `<hr><p><strong>${esc(item.price_label || "")}</strong></p><p>${t(lang, "noCart")}</p><p><a class="btn" href="mailto:${esc(settings.site.contactEmail)}">${esc(item.contact_label || t(lang, "contactCta"))}</a> <span class="small">LINE: ${esc(settings.site.contactLine)}</span></p>` : ""}</div></section>`;
  return layout(lang, settings, nav, { title: item.meta_title || item.title, description: item.meta_description || item.excerpt, keywords: [item.keywords_short, item.keywords_long].filter(Boolean).join(", "), og: { title: item.og_title, description: item.og_description, image: item.og_image }, canonical: item.canonical_url || undefined, noindex: !!item.noindex, jsonLd, path, body });
}
export function pageDetail(lang, settings, nav, item, parent, path) {
  const body = `<section><div class="wrap"><p><a href="/${lang}">${t(lang, "back")}</a>${parent ? ` · <a href="/${lang}/pages/${esc(parent.slug)}">${esc(parent.title)}</a>` : ""}</p><h1 class="display" style="font-size:clamp(36px,6vw,64px)">${esc(item.title)}</h1><div>${mdToHtml(item.content)}</div></div></section>`;
  return layout(lang, settings, nav, { title: item.meta_title || `${item.title} — ${settings.site.name}`, description: item.meta_description || item.excerpt, keywords: [item.keywords_short, item.keywords_long].filter(Boolean).join(", "), noindex: !!item.noindex, path, body });
}
// ── Admin ──
export function adminLayout(title, body, active = "") {
  return `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} — Admin</title><style>${CSS}</style></head><body><header><div class="wrap"><a class="logo" href="/admin">${esc(cfg.name)} ADMIN</a><nav><a href="/admin/articles">文章</a><a href="/admin/products">產品</a><a href="/admin/pages">頁面</a><a href="/admin/menu">選單</a><a href="/admin/inquiries">詢問單</a><a href="/admin/settings">設定</a><a href="/zh">前台 ↗</a></nav></div></header><main><section><div class="wrap">${body}</div></section></main></body></html>`;
}
export function editorPage(kind, item = {}, pages = []) {
  const isNew = !item.id;
  const label = kind === "articles" ? "文章" : kind === "products" ? "產品" : "頁面";
  const fields = (name, labelZh, type = "text") => `<label>${labelZh}<${type === "textarea" ? `textarea name="${name}" rows="8" id="f-${name}"` : `input name="${name}" id="f-${name}" value="${esc(item[name] || "")}"`}${type === "textarea" ? `>${esc(item[name] || "")}</textarea>` : ">"}</label>`;
  const parentOpts = kind === "pages" ? `<label>上層頁面（子頁面用；留空為主頁面）<select name="parent_slug"><option value="">（無上層）</option>${pages.filter(p => p.lang === (item.lang || "zh") && p.slug !== item.slug).map(p => `<option value="${esc(p.slug)}" ${item.parent_slug === p.slug ? "selected" : ""}>${esc(p.title)} (${esc(p.slug)})</option>`).join("")}</select></label><label>排序<input name="sort_order" type="number" value="${item.sort_order ?? 0}"></label>` : "";
  return adminLayout(`${isNew ? "新增" : "編輯"}${label}`, `
<h1 class="display">${isNew ? "新增" : "編輯"}${label}</h1>
<p><button type="button" onclick="document.getElementById('seo-panel').hidden=false;runSeo()">✦ AI 優化建議（開啟側邊面板）</button> <a href="/admin/${kind}">← 回列表</a></p>
<form method="post" action="/admin/${kind}/save" enctype="multipart/form-data">
<input type="hidden" name="id" value="${item.id || ""}">
${fields("slug", "Slug（網址）")}<label>語系<select name="lang">${["zh", "en", "es", "vi"].map(l => `<option value="${l}" ${item.lang === l ? "selected" : ""}>${l}</option>`).join("")}</select></label>
${parentOpts}
<label>標題<input name="title" id="f-title" value="${esc(item.title || "")}"></label>
<label>摘要<textarea name="excerpt" rows="3" id="f-excerpt">${esc(item.excerpt || "")}</textarea></label>
<label>內文（Markdown）<textarea name="content" rows="12" id="f-content">${esc(item.content || "")}</textarea></label>
${kind === "products" ? `<label>價格標示<input name="price_label" value="${esc(item.price_label || "")}"></label><label>聯絡按鈕文字<input name="contact_label" value="${esc(item.contact_label || "")}"></label>` : ""}
<label>狀態 <select name="status"><option value="published" ${item.status === "published" ? "selected" : ""}>已發布</option><option value="draft" ${item.status !== "published" ? "selected" : ""}>草稿</option></select></label>
<label><input type="checkbox" name="noindex" value="1" style="width:auto" ${item.noindex ? "checked" : ""}> noindex（不要被搜尋引擎收錄）</label>
<h2>SEO 設定（像 WordPress 外掛）</h2>
${fields("meta_title", "Meta 標題")}${fields("meta_description", "Meta 描述", "textarea")}${fields("keywords_short", "短尾關鍵字（逗號分隔）")}${fields("keywords_long", "長尾關鍵字（逗號分隔）", "textarea")}${fields("og_title", "OG 標題")}${fields("og_description", "OG 描述", "textarea")}${fields("og_image", "OG 圖片網址")}${fields("canonical_url", "Canonical 網址")}${fields("cover_image", "封面圖片網址")}${fields("cover_alt", "封面圖片 alt")}
<label>上傳封面圖（本機存到 public/uploads；Cloudflare 上請改用 R2，見 README）<input type="file" name="cover_file" accept="image/*"></label>
<button type="submit">儲存</button></form>
<aside class="seo-panel" id="seo-panel" hidden><h2>✦ AI 優化建議</h2><p class="small">規則式分析，不需任何 API key、不連外部服務。</p><div id="seo-result"><p>按下方按鈕分析目前的標題、內文與關鍵字。</p></div><p><button type="button" onclick="runSeo()">重新分析</button> <button type="button" onclick="document.getElementById('seo-panel').hidden=true">關閉</button></p></aside>
<script>
async function runSeo(){
  const v=id=>document.getElementById(id)?.value||"";
  const res=await fetch("/admin/api/seo-analyze",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title:v("f-title"),metaTitle:v("f-meta_title"),metaDescription:v("f-meta_description"),content:v("f-content"),keywordsShort:v("f-keywords_short"),keywordsLong:v("f-keywords_long"),coverAlt:v("f-cover_alt"),slug:v("f-slug")})});
  const d=await res.json();
  document.getElementById("seo-result").innerHTML='<div class="score">'+d.score+'<span style="font-size:20px">/100</span></div><p>'+d.summary+'</p>'+d.checks.map(c=>'<p class="'+(c.pass?'pass':'fail')+'">'+(c.pass?'✓ ':'✗ ')+c.label+' — '+c.detail+(c.suggestion?'<br><small>'+c.suggestion+'</small>':'')+'</p>').join("")+'<p><button type="button" onclick="applyMeta()">一鍵套用建議的 Meta 描述</button></p><p class="small">建議 Meta 描述：'+d.suggestedMetaDescription+'</p>';
  window._suggestedMeta=d.suggestedMetaDescription;
}
function applyMeta(){ if(window._suggestedMeta){ document.getElementById("f-meta_description").value=window._suggestedMeta; alert("已套用建議的 Meta 描述"); } }
</script>`);
}

// ── Admin: settings / menu / inquiries ──
import { themeSets, presets } from "./content.js";
export function settingsPage(settings) {
  const site = settings.site;
  const a = site.analytics || {};
  const sec = site.sections || {};
  const themeOpts = themeSets.map(ts => `<option value="${ts.id}" ${site.themePreset === ts.id ? "selected" : ""}>${esc(pick(ts.name, "zh"))} — ${ts.colours.cream} / ${ts.colours.accent}</option>`).join("");
  const presetBtns = presets.map(p => `<button type="submit" name="preset" value="${p.id}" form="preset-form">${esc(pick(p.name, "zh"))}</button>`).join(" ");
  const secBox = (k, label) => `<label class="check"><input type="checkbox" name="section_${k}" value="1" style="width:auto" ${sec[k] !== false ? "checked" : ""}> ${label}</label>`;
  return adminLayout("設定", `
<h1 class="display">網站設定 SETTINGS</h1>
<h2>快速客製</h2>
<p class="small">一鍵套用配色與主推服務（只改配色與主推，不會動到服務內容與價格）。</p>
<form id="preset-form" method="post" action="/admin/settings/preset">${presetBtns}</form>
<p><a class="btn" href="/admin/settings/export">匯出設定 JSON</a></p>
<form method="post" action="/admin/settings/import" enctype="multipart/form-data"><label>匯入設定 JSON（複製到下一站用）<input type="file" name="settings_file" accept=".json,application/json"></label><button type="submit">匯入</button></form>
<form method="post" action="/admin/settings/save">
<h2>品牌與聯絡</h2>
<label>品牌名稱<input name="name" value="${esc(site.name)}"></label>
<label>簡稱<input name="shortName" value="${esc(site.shortName || "")}"></label>
<label>聯絡 Email<input name="contactEmail" value="${esc(site.contactEmail || "")}"></label>
<label>LINE<input name="contactLine" value="${esc(site.contactLine || "")}"></label>
<label>電話<input name="contactPhone" value="${esc(site.contactPhone || "")}"></label>
<label>Instagram<input name="instagram" value="${esc(site.social?.instagram || "")}"></label>
<label>Threads<input name="threads" value="${esc(site.social?.threads || "")}"></label>
<label>YouTube<input name="youtube" value="${esc(site.social?.youtube || "")}"></label>
<h2>主標語（四語）</h2>
<label>中文標語<textarea name="taglineZh" rows="2">${esc(site.taglineZh || "")}</textarea></label>
<label>英文標語<textarea name="taglineEn" rows="2">${esc(site.taglineEn || "")}</textarea></label>
<label>西文標語<textarea name="taglineEs" rows="2">${esc(site.taglineEs || "")}</textarea></label>
<label>越文標語<textarea name="taglineVi" rows="2">${esc(site.taglineVi || "")}</textarea></label>
<h2>主題配色</h2>
<label>主題<select name="themePreset">${themeOpts}</select></label>
<label>底色 cream<input name="cream" value="${esc(site.colours?.cream || "")}"></label>
<label>墨色 ink<input name="ink" value="${esc(site.colours?.ink || "")}"></label>
<label>紙色 paper<input name="paper" value="${esc(site.colours?.paper || "")}"></label>
<label>強調色 accent<input name="accent" value="${esc(site.colours?.accent || "")}"></label>
<label>淡色 muted<input name="muted" value="${esc(site.colours?.muted || "")}"></label>
<h2>首頁區塊開關</h2>
${secBox("services", "服務")}${secBox("advantages", "優勢")}${secBox("work", "作品")}${secBox("pricing", "價格")}${secBox("processSection", "流程與 FAQ")}${secBox("articles", "文章")}${secBox("products", "產品")}${secBox("contactForm", "聯絡表單")}
<h2>Google 追蹤</h2>
<p class="small">只填 ID 就好，沒填的就不會載入。不要貼金鑰，也不用 API key。</p>
<label>GA4 測量 ID（G-XXXX）<input name="ga4Id" value="${esc(a.ga4Id || "")}" placeholder="G-"></label>
<label>GTM 容器 ID（GTM-XXXX）<input name="gtmId" value="${esc(a.gtmId || "")}" placeholder="GTM-"></label>
<label>Google Ads ID（AW-XXXX）<input name="googleAdsId" value="${esc(a.googleAdsId || "")}" placeholder="AW-"></label>
<label>Google Ads 轉換標籤<input name="googleAdsConversionLabel" value="${esc(a.googleAdsConversionLabel || "")}"></label>
<label>Search Console 驗證碼<input name="searchConsoleVerification" value="${esc(a.searchConsoleVerification || "")}"></label>
<button type="submit">儲存設定</button></form>`);
}
export function menuPage(nav) {
  const rows = [];
  const walk = (items, depth) => {
    for (const it of items) {
      rows.push({ it, depth });
      if (it.children?.length) walk(it.children, depth + 1);
    }
  };
  walk(nav, 0);
  const labelInputs = (it, i) => ["zh", "en", "es", "vi"].map(l => `<input name="label_${i}_${l}" value="${esc(it.label?.[l] || "")}" placeholder="${l}" style="width:23%">`).join("");
  return adminLayout("選單", `
<h1 class="display">右上選單 MENU</h1>
<p class="small">改名稱、排序、顯示／隱藏。子頁面縮排顯示。targetType：services（首頁服務群組）、section（首頁區塊）、page（獨立頁面 slug）、articles、products、external（完整網址）。</p>
<form method="post" action="/admin/menu/save">
<table><tr><th>名稱（中／英／西／越）</th><th>類型</th><th>目標</th><th>排序</th><th>顯示</th><th></th></tr>
${rows.map(({ it, depth }, i) => `<tr><td style="padding-left:${8 + depth * 24}px"><input type="hidden" name="id_${i}" value="${esc(it.id)}">${labelInputs(it, i)}</td><td><select name="targetType_${i}">${["services", "section", "page", "articles", "products", "external"].map(x => `<option ${it.targetType === x ? "selected" : ""}>${x}</option>`).join("")}</select></td><td><input name="target_${i}" value="${esc(it.target || "")}"></td><td><input name="sort_${i}" type="number" value="${it.sort ?? 0}" style="width:60px"></td><td><input type="checkbox" name="visible_${i}" value="1" style="width:auto" ${it.visible !== false ? "checked" : ""}></td><td><button type="submit" name="delete" value="${esc(it.id)}" formaction="/admin/menu/delete" onclick="return confirm('確定刪除這個選單項目？')">刪除</button></td></tr>`).join("")}
</table>
<input type="hidden" name="count" value="${rows.length}">
<h2>新增選單項目</h2>
<label>名稱（中文）<input name="new_label_zh"></label>
<label>名稱（英文）<input name="new_label_en"></label>
<label>類型<select name="new_targetType"><option>services</option><option>section</option><option>page</option><option>articles</option><option>products</option><option>external</option></select></label>
<label>目標<input name="new_target" placeholder="群組 id / 區塊 id / 頁面 slug / 網址"></label>
<label>上層（子頁面用）<select name="new_parent"><option value="">（主選單）</option>${rows.filter(r => r.depth === 0).map(r => `<option value="${esc(r.it.id)}">${esc(r.it.label?.zh || r.it.id)}</option>`).join("")}</select></label>
<button type="submit">儲存選單</button></form>`);
}
export function inquiriesPage(items) {
  return adminLayout("詢問單", `
<h1 class="display">詢問單 INQUIRIES</h1>
<table><tr><th>姓名／公司</th><th>Email / 電話 / LINE</th><th>服務</th><th>預算／時程</th><th>需求</th><th>狀態</th><th></th></tr>
${items.map(it => `<tr><td>${esc(it.name)}${it.company ? `<br><span class="small">${esc(it.company)}</span>` : ""}</td><td class="small">${esc(it.email)}<br>${esc(it.phone)} ${esc(it.line)}</td><td class="small">${esc(it.services || "")}</td><td class="small">${esc(it.budget || "")}<br>${esc(it.timeline || "")}</td><td class="small">${esc((it.message || "").slice(0, 120))}${it.attachment_name ? `<br>附件：${esc(it.attachment_name)}` : ""}</td><td>${esc(it.status)}</td><td><form method="post" action="/admin/inquiries/${it.id}/handled" style="display:inline"><button>已處理</button></form> <form method="post" action="/admin/inquiries/${it.id}/delete" style="display:inline" onsubmit="return confirm('確定刪除？')"><button>刪除</button></form></td></tr>`).join("") || `<tr><td colspan="7">尚無詢問單。</td></tr>`}</table>`);
}
