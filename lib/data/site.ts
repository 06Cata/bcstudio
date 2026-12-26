// @ts-nocheck — ported verbatim from the Hono version (src/); data only.
// ── THE ONLY FILE YOU NEED TO EDIT TO REBRAND THIS TEMPLATE ──
// Change these values and the whole site (name, tagline, contact, pricing,
// colours, social links) updates. No studio name is hard-coded in pages.
// Content (services, process, FAQs, pages, nav) lives in src/content.js.
// Admin edits (settings / pages / menu) are stored in D1 (or data/db.json
// locally) and override these defaults at runtime.
export const siteConfig = {
  name: "BC Studio",
  shortName: "BC",
  taglineZh: "從數位，到 AI —— 幫你的事業追上時代。",
  taglineEn: "From digital to AI — helping your business keep up with the times.",
  taglineEs: "Diseño de marca × Sitios y sistemas × Automatización con IA × Marketing digital",
  taglineVi: "Thiết kế thương hiệu × Website & hệ thống × Tự động hóa AI × Marketing số",
  descriptionZh: "BC Studio 有設計師也有工程師。Logo、網站、影音、LINE Bot、廣告投放都可以找我們，起價寫在合作方式那一區。",
  descriptionEn: "BC Studio has designers and engineers. Logos, websites, video, LINE bots and ad campaigns — starting prices are listed under Working With Us.",
  descriptionEs: "BC Studio tiene diseñadores e ingenieros. Logos, sitios web, video, bots de LINE y publicidad: los precios desde están en Trabajar con nosotros.",
  descriptionVi: "BC Studio có cả nhà thiết kế và kỹ sư. Logo, website, video, LINE Bot và chạy quảng cáo đều làm được; giá khởi điểm nằm ở mục Hợp tác với chúng tôi.",
  // Contact details are intentionally empty: fill them in the admin
  // (Settings) instead of shipping fake contact data.
  contactEmail: "",
  contactLine: "",
  contactPhone: "",
  social: { instagram: "", threads: "", youtube: "" },
  colours: { cream: "#F2EFE9", ink: "#111111", paper: "#FBF9F4", accent: "#C8371F", muted: "#6B665E" },
  themePreset: "biga",
  // Six theme colour sets (admin can switch; see src/content.js themeSets).
  // Pricing tiers shown on the home page — Kuo's starting prices, 2026-12-26.
  // Small print (shown under pricing): 未稅，主機、網域、廣告費、LINE／Notion 訂閱另計。
  pricing: [
    { id: "brand-visual", nameZh: "品牌與視覺", nameEn: "Brand & Visual", nameEs: "Marca e imagen", nameVi: "Thương hiệu & hình ảnh",
      priceZh: "NT$6,000 起", priceEn: "From NT$6,000", priceEs: "Desde NT$6,000", priceVi: "Từ NT$6,000", unitZh: "Logo 設計", unitEn: "Logo design", unitEs: "Diseño de logo", unitVi: "Thiết kế logo",
      pointsZh: ["Logo 設計｜NT$6,000 起", "品牌識別｜NT$15,000 起", "圖文設計、數位宣傳圖、簡報設計", "印刷品、禮品、商品週邊、展場物料依規格估算"],
      pointsEn: ["Logo design｜From NT$6,000", "Brand identity｜From NT$15,000", "Graphic design, promo graphics, presentation design", "Print, gifts, merchandise & event materials estimated by spec"],
      pointsEs: ["Diseño de logo｜Desde NT$6,000", "Identidad de marca｜Desde NT$15,000", "Diseño gráfico, gráficos promocionales, presentaciones", "Impresos, regalos, merchandising y materiales de eventos se estiman por especificación"],
      pointsVi: ["Thiết kế logo｜Từ NT$6,000", "Nhận diện thương hiệu｜Từ NT$15,000", "Thiết kế đồ họa, hình ảnh quảng bá, thuyết trình", "Ấn phẩm, quà tặng, sản phẩm phụ kiện, vật phẩm sự kiện ước tính theo quy cách"] },
    { id: "video-content", nameZh: "影音與內容", nameEn: "Video & Content", nameEs: "Video y contenido", nameVi: "Video & nội dung",
      priceZh: "NT$3,000／支起", priceEn: "From NT$3,000", priceEs: "Desde NT$3,000", priceVi: "Từ NT$3,000", unitZh: "影音剪輯", unitEn: "/ video", unitEs: "/ video", unitVi: "/ video",
      pointsZh: ["影音剪輯｜NT$3,000／支起", "商品攝影｜NT$400／件起", "社群圖文｜NT$800／則起"],
      pointsEn: ["Video editing｜From NT$3,000 / video", "Product photography｜From NT$400 / item", "Social content｜From NT$800 / post"],
      pointsEs: ["Edición de video｜Desde NT$3,000 / video", "Fotografía de producto｜Desde NT$400 / pieza", "Contenido social｜Desde NT$800 / publicación"],
      pointsVi: ["Dựng video｜Từ NT$3,000 / video", "Chụp ảnh sản phẩm｜Từ NT$400 / món", "Nội dung mạng xã hội｜Từ NT$800 / bài"] },
    { id: "web-systems", nameZh: "網站與系統", nameEn: "Websites & Systems", nameEs: "Sitios web y sistemas", nameVi: "Website & hệ thống",
      priceZh: "NT$4,000 起", priceEn: "From NT$4,000", priceEs: "Desde NT$4,000", priceVi: "Từ NT$4,000", unitZh: "一頁式網站", unitEn: "One-page website", unitEs: "Sitio de una página", unitVi: "Website một trang",
      pointsZh: ["一頁式網站｜NT$4,000 起", "商家官網｜NT$15,000 起", "全客製網站／系統｜NT$40,000 起", "多渠道行銷／銷售儀表版"],
      pointsEn: ["One-page website｜From NT$4,000", "Business website｜From NT$15,000", "Custom website / system｜From NT$40,000", "Multi-channel marketing / sales dashboards"],
      pointsEs: ["Sitio de una página｜Desde NT$4,000", "Sitio corporativo｜Desde NT$15,000", "Sitio / sistema a medida｜Desde NT$40,000", "Paneles multicanal de marketing / ventas"],
      pointsVi: ["Website một trang｜Từ NT$4,000", "Website doanh nghiệp｜Từ NT$15,000", "Website / hệ thống tùy chỉnh｜Từ NT$40,000", "Bảng điều khiển marketing / bán hàng đa kênh"] },
    { id: "ai-marketing", nameZh: "AI 自動化與行銷", nameEn: "AI Automation & Marketing", nameEs: "Automatización con IA y marketing", nameVi: "Tự động hóa AI & marketing",
      priceZh: "NT$2,000／月起", priceEn: "From NT$2,000/mo", priceEs: "Desde NT$2,000/mes", priceVi: "Từ NT$2,000/tháng", unitZh: "Google Maps + Ads", unitEn: "Google Maps + Ads", unitEs: "Google Maps + Ads", unitVi: "Google Maps + Ads",
      pointsZh: ["LINE Bot｜NT$5,000 起", "AI 工作流程自動化｜NT$15,000 起", "Notion 系統建置｜NT$10,000 起", "社群代操｜NT$3,000／月起", "Google Maps + Ads｜NT$2,000／月起＋廣告費 15%"],
      pointsEn: ["LINE Bot｜From NT$5,000", "AI workflow automation｜From NT$15,000", "Notion system setup｜From NT$10,000", "Social media management｜From NT$3,000/mo", "Google Maps + Ads｜From NT$2,000/mo + 15% of ad spend"],
      pointsEs: ["Bot de LINE｜Desde NT$5,000", "Automatización de flujos con IA｜Desde NT$15,000", "Configuración de Notion｜Desde NT$10,000", "Gestión de redes sociales｜Desde NT$3,000/mes", "Google Maps + Ads｜Desde NT$2,000/mes + 15% de la inversión publicitaria"],
      pointsVi: ["LINE Bot｜Từ NT$5,000", "Tự động hóa quy trình AI｜Từ NT$15,000", "Xây dựng hệ thống Notion｜Từ NT$10,000", "Quản trị mạng xã hội｜Từ NT$3,000/tháng", "Google Maps + Ads｜Từ NT$2,000/tháng + 15% chi phí quảng cáo"] }
  ],
  // Google tracking — all empty by default; tags only load when filled in
  // (admin Settings → Google 追蹤). No LLM, no API key, no external calls.
  analytics: { ga4Id: "", gtmId: "", googleAdsId: "", googleAdsConversionLabel: "", searchConsoleVerification: "", loadInPreview: false },
  // Homepage section toggles (admin Settings can switch them off).
  sections: { services: true, advantages: true, work: true, pricing: true, processSection: true, articles: true, products: true, about: true, contactForm: true },
  defaultLang: "zh",
  langs: ["zh", "en", "es", "vi"]
};
export default siteConfig;
