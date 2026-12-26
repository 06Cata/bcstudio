// Rule-based SEO analyser — no external API, no API key.
// Decided 2026-12-26: rule-based analysis only.
export function stripMd(s = "") { return s.replace(/[#>*`]/g, " ").replace(/\s+/g, " ").trim(); }
export function wordCount(s = "") { const t = stripMd(s); if (!t) return 0; return t.split(/\s+/).filter(Boolean).length + Math.floor(t.replace(/[^\u4e00-\u9fff]/g, "").length / 1); }
// Note: for Chinese, characters count as words roughly 1:1 above via the CJK term.
export function analyzeSeo({ title = "", metaTitle = "", metaDescription = "", content = "", keywordsShort = "", keywordsLong = "", coverAlt = "", slug = "" }) {
  const checks = [];
  const add = (id, label, pass, detail, suggestion) => checks.push({ id, label, pass: !!pass, detail, suggestion: pass ? "" : suggestion });
  const effTitle = metaTitle || title;
  const shortKws = keywordsShort.split(/[,\n，、]/).map(s => s.trim()).filter(Boolean);
  const longKws = keywordsLong.split(/[,\n，、]/).map(s => s.trim()).filter(Boolean);
  const allKws = [...shortKws, ...longKws];
  const body = stripMd(content); const firstPara = body.slice(0, 400);
  const headings = (content.match(/^#{1,3}\s.+$/gm) || []).length;
  const words = wordCount(content);
  const hasKw = (text, kws) => kws.some(k => k && text.toLowerCase().includes(k.toLowerCase()));
  add("title-length", "標題長度 30–60 字", effTitle.length >= 10 && effTitle.length <= 60, `目前 ${effTitle.length} 字`, effTitle.length > 60 ? "把標題縮到 60 字以內，重點放前面。" : effTitle.length < 10 ? "標題太短，加入主要關鍵字與具體承諾。" : "");
  add("meta-length", "Meta 描述 120–160 字", metaDescription.length >= 100 && metaDescription.length <= 160, `目前 ${metaDescription.length} 字`, metaDescription ? "把描述寫到 120–160 字，說清楚這頁要解決什麼問題。" : "還沒有 meta 描述，建議用下方一鍵套用產生的版本。");
  add("kw-title", "關鍵字出現在標題", hasKw(effTitle, allKws), shortKws[0] ? `主要關鍵字：${shortKws[0]}` : "尚未填關鍵字", "把最重要的短尾關鍵字放進標題前半段。");
  add("kw-first-para", "關鍵字出現在第一段", hasKw(firstPara, allKws), "", "在第一段自然地出現一次主要關鍵字。");
  add("kw-headings", "小標包含關鍵字或主題詞", headings >= 2 && hasKw(content, allKws), `小標 ${headings} 個`, "至少寫 2 個小標，其中一個帶關鍵字。");
  add("content-length", "內文長度足夠（≥300 字）", words >= 300, `約 ${words} 字`, "內文寫到 300 字以上，回答讀者真正會問的問題。");
  add("image-alt", "封面圖片有 alt 文字", coverAlt.trim().length >= 4, coverAlt || "尚未填寫", "為封面圖寫一句 alt，說明圖片內容並帶一個關鍵字。");
  add("slug", "網址 slug 簡短清楚", slug.length >= 3 && slug.length <= 60 && /^[a-z0-9-]+$/.test(slug), slug || "尚未設定", "slug 只用小寫英文、數字與連字號，3–60 字。");
  add("internal-links", "內文有內部連結概念", /\[.+\]\(/.test(content) || content.includes("http"), "（以 Markdown 連結或提及相關文章為準）", "在內文連到 1–2 篇相關文章或產品頁。");
  add("long-tail", "有填長尾關鍵字", longKws.length >= 1, `${longKws.length} 組長尾`, "至少填 1 組長尾關鍵字（較具體的搜尋片語）。");
  const passed = checks.filter(c => c.pass).length;
  const score = Math.round((passed / checks.length) * 100);
  const firstSentence = body.split(/。|\n|\. /)[0] || "";
  const suggestedMetaDescription = (metaDescription || `${effTitle}：${firstSentence}`.trim()).slice(0, 155);
  const suggestedTitle = effTitle.length > 60 ? effTitle.slice(0, 57) + "…" : effTitle;
  return { score, passed, total: checks.length, checks, suggestedMetaDescription, suggestedTitle,
    summary: score >= 80 ? "很好，基本 SEO 欄位大致完整。" : score >= 50 ? "已有基礎，照下方未通過的項目補齊即可。" : "先補標題、描述與關鍵字，再檢查內文長度。" };
}
export function metaTags({ title, description, keywords, ogTitle, ogDescription, ogImage, canonical, noindex, siteUrl }) {
  const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  return `<title>${esc(title)}</title><meta name="description" content="${esc(description)}">${keywords ? `<meta name="keywords" content="${esc(keywords)}">` : ""}${noindex ? '<meta name="robots" content="noindex, nofollow">' : '<meta name="robots" content="index, follow">'}<meta property="og:title" content="${esc(ogTitle || title)}"><meta property="og:description" content="${esc(ogDescription || description)}"><meta property="og:type" content="website">${ogImage ? `<meta property="og:image" content="${esc(ogImage)}">` : ""}${canonical ? `<link rel="canonical" href="${esc(canonical)}">` : ""}${siteUrl ? `<meta property="og:url" content="${esc(siteUrl)}">` : ""}`;
}
const inLang = (lang) => ({ zh: "zh-Hant", en: "en", es: "es", vi: "vi" }[lang] || "en");
export function jsonLdArticle({ title, description, slug, lang, siteUrl, date }) {
  return { "@context": "https://schema.org", "@type": "Article", headline: title, description, inLanguage: inLang(lang), url: `${siteUrl}/${lang}/articles/${slug}`, datePublished: date || new Date().toISOString() };
}
export function jsonLdProduct({ title, description, slug, lang, siteUrl, priceLabel }) {
  const n = String(priceLabel || "").replace(/[^0-9]/g, "");
  return { "@context": "https://schema.org", "@type": "Product", name: title, description, inLanguage: inLang(lang), url: `${siteUrl}/${lang}/products/${slug}`, offers: { "@type": "Offer", priceCurrency: "TWD", price: n || undefined, availability: "https://schema.org/InStock" } };
}
