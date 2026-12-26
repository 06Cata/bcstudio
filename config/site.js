// ── THE ONLY FILE YOU NEED TO EDIT TO REBRAND THIS TEMPLATE ──
// Change these values and the whole site (name, tagline, contact, pricing,
// colours, social links) updates. No studio name is hard-coded in pages.
export const siteConfig = {
  name: "BIGA STUDIO",
  shortName: "BIGA",
  taglineZh: "從數位，到 AI —— 幫你的事業追上時代。",
  taglineEn: "From digital to AI — helping your business keep up with the times.",
  descriptionZh: "工作室官網套版：服務、作品、文章、產品展示，後台上架、多語系、SEO 一次到位。",
  descriptionEn: "A studio website template: services, portfolio, articles and product showcase, with admin, multilingual support and SEO built in.",
  contactEmail: "hello@example.com",
  contactLine: "@example-studio",
  contactPhone: "+886-2-0000-0000",
  social: { instagram: "https://instagram.com/example.studio", threads: "https://threads.net/@example.studio", youtube: "https://youtube.com/@example-studio" },
  colours: { cream: "#F2EFE9", ink: "#111111", paper: "#FBF9F4", accent: "#C8371F", muted: "#6B665E" },
  // Pricing tiers shown on the home page (edit freely; currency/labels are placeholders).
  pricing: [
    { id: "standard", nameZh: "標準方案", nameEn: "Standard", price: "$1.2K", unitZh: "/ 專案", unitEn: "/ project", pointsZh: ["單頁或小型官網", "文章與產品上架", "基本 SEO 設定"], pointsEn: ["Single page or small site", "Articles & products", "Basic SEO setup"] },
    { id: "business", nameZh: "商業方案", nameEn: "Business", price: "$3.2K", unitZh: "/ 專案", unitEn: "/ project", pointsZh: ["多語系官網", "後台與 SEO 完整設定", "AI 優化建議面板"], pointsEn: ["Multilingual site", "Full admin & SEO setup", "AI suggestions panel"] }
  ],
  defaultLang: "zh",
  langs: ["zh", "en"]
};
export default siteConfig;
