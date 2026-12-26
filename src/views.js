import { siteConfig as cfg } from "../config/site.js";
import { CSS } from "./styles.js";
import { t, otherLang } from "./i18n.js";
import { metaTags, jsonLdArticle, jsonLdProduct } from "./seo.js";
import { seedServices, seedPortfolio } from "./seed.js";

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
export function layout(lang, { title, description, keywords, og, canonical, noindex, jsonLd, body }) {
  const other = otherLang(lang);
  const siteUrl = (typeof process !== "undefined" ? process.env.SITE_URL : "") || "";
  return `<!doctype html><html lang="${lang === "zh" ? "zh-Hant" : "en"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${metaTags({ title, description, keywords, ogTitle: og?.title, ogDescription: og?.description, ogImage: og?.image, canonical, noindex, siteUrl })}<style>${CSS}</style>${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ""}</head><body>
<header><div class="wrap"><a class="logo" href="/${lang}">${esc(cfg.name)}</a><nav><a href="/${lang}#services">${t(lang, "navServices")}</a><a href="/${lang}#work">${t(lang, "navWork")}</a><a href="/${lang}/articles">${t(lang, "navArticles")}</a><a href="/${lang}/products">${t(lang, "navProducts")}</a><a href="/${lang}#pricing">${t(lang, "navPricing")}</a><a href="/${lang}#contact">${t(lang, "navContact")}</a></nav><a class="lang" href="${"/" + other + (typeof window === "undefined" ? "" : "")}" onclick="event.preventDefault();location.pathname='/${other}'+location.pathname.slice(3)">${lang === "zh" ? "EN" : "中文"}</a></div></header>
<main>${body}</main>
<footer id="contact"><div class="wrap"><h2 class="display">${t(lang, "touch")}</h2><p>Email: <a href="mailto:${esc(cfg.contactEmail)}">${esc(cfg.contactEmail)}</a> · LINE: ${esc(cfg.contactLine)} · ${esc(cfg.contactPhone)}</p><p class="small">${esc(cfg.name)} — ${lang === "zh" ? cfg.descriptionZh : cfg.descriptionEn}</p><p class="small"><a href="/admin">Admin</a> · <a href="/sitemap.xml">Sitemap</a></p></div></footer></body></html>`;
}
function serviceCards(lang) {
  return seedServices.map(s => `<article class="card"><div class="num">${s.n}</div><h3>${esc(lang === "zh" ? s.titleZh : s.titleEn)}</h3><p>${esc(lang === "zh" ? s.bodyZh : s.bodyEn)}</p>${(lang === "zh" ? s.faqsZh : s.faqsEn).map(([q, a]) => `<details><summary>${esc(q)}</summary><p class="small">${esc(a)}</p></details>`).join("")}</article>`).join("");
}
export function homePage(lang, articles, products) {
  const body = `
<section class="hero"><div class="wrap"><div class="kicker">${t(lang, "heroKicker")}</div><h1 class="display">${t(lang, "heroLine1")}<br>${t(lang, "heroLine2")}</h1><p>${t(lang, "heroSub")}</p><p><a class="btn" href="/${lang}#contact">${t(lang, "ctaStart")}</a><a class="btn ghost" href="/${lang}#services">${t(lang, "ctaServices")}</a></p></div></section>
<section id="services"><div class="wrap"><h2 class="display">${t(lang, "ourService")}</h2><div class="grid3">${serviceCards(lang)}</div></div></section>
<section class="black"><div class="wrap"><h2 class="display">${t(lang, "greatService")}</h2><p class="small">${lang === "zh" ? "每一項服務都可以分階段開始：先確認目標與範圍，再做第一版。" : "Every service can start in phases: agree the goal and scope first, then ship version one."}</p><div class="grid3">${seedServices.map(s => `<div class="card"><div class="num">${s.n}</div><h3>${esc(lang === "zh" ? s.titleZh : s.titleEn)}</h3></div>`).join("")}</div></div></section>
<section class="black"><div class="wrap"><h2 class="display">${t(lang, "deliver")}</h2></div></section>
<section><div class="wrap"><h2 class="display">${t(lang, "unique")}</h2><div class="grid2"><div class="card"><p>${lang === "zh" ? "不只做一個網站，而是做一個可以一直長大的系統：內容、產品、文章都能在後台自己更新。" : "Not just a website, but a system that keeps growing: content, products and articles are all editable from the admin."}</p></div><div class="thumb">IMAGE — ${esc(cfg.shortName)}</div></div></div></section>
<section id="work"><div class="wrap"><h2 class="display">${t(lang, "portfolio")}</h2><div class="grid2">${seedPortfolio.map(p => `<article class="card"><div class="thumb">${esc(p.n)} — ${esc(lang === "zh" ? p.catZh : p.catEn)}</div><h3>${esc(lang === "zh" ? p.titleZh : p.titleEn)}</h3><p class="small">${esc(lang === "zh" ? p.catZh : p.catEn)} · ${p.year}</p></article>`).join("")}</div></div></section>
<section><div class="wrap"><h2 class="display">${t(lang, "showcase")}</h2><div class="grid3">${articles.slice(0, 3).map(a => `<article class="card"><p class="small">${t(lang, "articles")}</p><h3>${esc(a.title)}</h3><p class="small">${esc(a.excerpt)}</p><p><a href="/${lang}/articles/${esc(a.slug)}">${t(lang, "readMore")}</a></p></article>`).join("")}</div></div></section>
<section id="pricing" class="black"><div class="wrap"><h2 class="display">${t(lang, "pricing")}</h2><div class="grid2">${cfg.pricing.map(p => `<div class="card"><h3>${esc(lang === "zh" ? p.nameZh : p.nameEn)}</h3><div class="price">${esc(p.price)}<span style="font-size:16px">${esc(lang === "zh" ? p.unitZh : p.unitEn)}</span></div><ul>${(lang === "zh" ? p.pointsZh : p.pointsEn).map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`).join("")}</div></div></section>
<section><div class="wrap"><h2 class="display">${t(lang, "design")}</h2><div class="grid3">${products.map(p => `<article class="card"><h3>${esc(p.title)}</h3><p class="small">${esc(p.excerpt)}</p><p><strong>${esc(p.price_label || "")}</strong> · ${t(lang, "showcaseOnly")}</p><p><a href="/${lang}/products/${esc(p.slug)}">${t(lang, "readMore")}</a></p></article>`).join("")}</div></div></section>`;
  return layout(lang, { title: `${cfg.name} — ${lang === "zh" ? cfg.taglineZh : cfg.taglineEn}`, description: lang === "zh" ? cfg.descriptionZh : cfg.descriptionEn, keywords: lang === "zh" ? "工作室, 官網, 軟體開發, AI 導入" : "studio, website, software development, AI adoption", body });
}
export function listPage(lang, kind, items) {
  const isArt = kind === "articles";
  const body = `<section><div class="wrap"><h1 class="display">${t(lang, isArt ? "articles" : "products")}</h1><div class="grid3">${items.map(it => `<article class="card"><h3>${esc(it.title)}</h3><p class="small">${esc(it.excerpt)}</p>${it.price_label ? `<p><strong>${esc(it.price_label)}</strong> · ${t(lang, "showcaseOnly")}</p>` : ""}<p><a href="/${lang}/${kind}/${esc(it.slug)}">${t(lang, "readMore")}</a></p></article>`).join("") || `<p>${lang === "zh" ? "尚無內容。" : "Nothing here yet."}</p>`}</div></div></section>`;
  return layout(lang, { title: `${t(lang, isArt ? "articles" : "products")} — ${cfg.name}`, description: lang === "zh" ? cfg.descriptionZh : cfg.descriptionEn, body });
}
export function detailPage(lang, kind, item) {
  const isArt = kind === "articles";
  const siteUrl = (typeof process !== "undefined" ? process.env.SITE_URL : "") || "";
  const jsonLd = isArt ? jsonLdArticle({ title: item.title, description: item.meta_description || item.excerpt, slug: item.slug, lang, siteUrl }) : jsonLdProduct({ title: item.title, description: item.meta_description || item.excerpt, slug: item.slug, lang, siteUrl, priceLabel: item.price_label });
  const body = `<section><div class="wrap"><p><a href="/${lang}/${kind}">${t(lang, "back")}</a></p><h1 class="display" style="font-size:clamp(36px,6vw,64px)">${esc(item.title)}</h1><p>${esc(item.excerpt)}</p>${item.cover_alt ? `<p class="small">Image: ${esc(item.cover_alt)}</p>` : ""}<div>${mdToHtml(item.content)}</div>${!isArt ? `<hr><p><strong>${esc(item.price_label || "")}</strong></p><p>${t(lang, "noCart")}</p><p><a class="btn" href="mailto:${esc(cfg.contactEmail)}">${esc(item.contact_label || t(lang, "contactCta"))}</a> <span class="small">LINE: ${esc(cfg.contactLine)}</span></p>` : ""}</div></section>`;
  return layout(lang, { title: item.meta_title || item.title, description: item.meta_description || item.excerpt, keywords: [item.keywords_short, item.keywords_long].filter(Boolean).join(", "), og: { title: item.og_title, description: item.og_description, image: item.og_image }, canonical: item.canonical_url || undefined, noindex: !!item.noindex, jsonLd, body });
}
// ── Admin ──
export function adminLayout(title, body) {
  return `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} — Admin</title><style>${CSS}</style></head><body><header><div class="wrap"><a class="logo" href="/admin">${esc(cfg.name)} ADMIN</a><nav><a href="/admin/articles">文章</a><a href="/admin/products">產品</a><a href="/zh">前台 ↗</a></nav></div></header><main><section><div class="wrap">${body}</div></section></main></body></html>`;
}
const SEO_FIELDS = ["slug", "meta_title", "meta_description", "keywords_short", "keywords_long", "og_title", "og_description", "og_image", "canonical_url", "cover_image", "cover_alt"];
export function editorPage(kind, item = {}) {
  const isNew = !item.id;
  const label = kind === "articles" ? "文章" : "產品";
  const fields = (name, labelZh, type = "text") => `<label>${labelZh}<${type === "textarea" ? `textarea name="${name}" rows="8" id="f-${name}"` : `input name="${name}" id="f-${name}" value="${esc(item[name] || "")}"`}${type === "textarea" ? `>${esc(item[name] || "")}</textarea>` : ">"}</label>`;
  return adminLayout(`${isNew ? "新增" : "編輯"}${label}`, `
<h1 class="display">${isNew ? "新增" : "編輯"}${label}</h1>
<p><button type="button" onclick="document.getElementById('seo-panel').hidden=false;runSeo()">✦ AI 優化建議（開啟側邊面板）</button> <a href="/admin/${kind}">← 回列表</a></p>
<form method="post" action="/admin/${kind}/save" enctype="multipart/form-data">
<input type="hidden" name="id" value="${item.id || ""}">
${fields("slug", "Slug（網址）")}${fields("lang", "語系 zh / en")}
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
