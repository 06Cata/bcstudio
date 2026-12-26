export const dict = {
  zh: { navServices: "服務", navWork: "作品", navArticles: "文章", navProducts: "產品", navPricing: "方案", navContact: "聯絡", langLabel: "EN",
    heroKicker: "工作室 · STUDIO", heroLine1: "從數位，", heroLine2: "到 AI 轉型。", heroSub: "幫你的事業追上時代腳步。我們做網站、App 與 AI 導入，也接手照顧已經在跑的系統。",
    ctaStart: "開始聊聊", ctaServices: "看看服務", ourService: "OUR SERVICE", greatService: "GREAT SERVICE",
    deliver: "WE DELIVER EXPERIENCES THAT IGNITE IMAGINATION, EVOKE EMOTION, AND LEAVE A LASTING IMPACT.",
    unique: "UNIQUE CONCEPT", portfolio: "PORTFOLIO", showcase: "VISUAL SHOWCASE", pricing: "PRICING", design: "DESIGN CONCEPT", touch: "GET IN TOUCH",
    articles: "文章", products: "產品", readMore: "閱讀全文 →", contactCta: "聯絡我們聊聊", showcaseOnly: "展示專用 · 不提供線上結帳", noCart: "本產品只做展示，請用下方聯絡方式洽詢。",
    back: "← 回上一頁", published: "已發布", draft: "草稿", faq: "常見問題" },
  en: { navServices: "Services", navWork: "Work", navArticles: "Articles", navProducts: "Products", navPricing: "Pricing", navContact: "Contact", langLabel: "中文",
    heroKicker: "STUDIO · WORKSHOP", heroLine1: "From digital", heroLine2: "to AI transformation.", heroSub: "Helping your business keep up with the times. We build websites, apps and AI features — and look after the systems already running.",
    ctaStart: "Start a conversation", ctaServices: "See services", ourService: "OUR SERVICE", greatService: "GREAT SERVICE",
    deliver: "WE DELIVER EXPERIENCES THAT IGNITE IMAGINATION, EVOKE EMOTION, AND LEAVE A LASTING IMPACT.",
    unique: "UNIQUE CONCEPT", portfolio: "PORTFOLIO", showcase: "VISUAL SHOWCASE", pricing: "PRICING", design: "DESIGN CONCEPT", touch: "GET IN TOUCH",
    articles: "Articles", products: "Products", readMore: "Read more →", contactCta: "Contact us", showcaseOnly: "Showcase only · No online checkout", noCart: "This product is showcase only — please contact us using the details below.",
    back: "← Back", published: "Published", draft: "Draft", faq: "FAQ" }
};
export const t = (lang, key) => (dict[lang] || dict.zh)[key] || key;
export const otherLang = (lang) => (lang === "zh" ? "en" : "zh");
