// Seed data — all copy is placeholder/template copy, written for this template.
// Services follow the Chimapp structure (4 service areas + FAQ-style Q&A)
// but every sentence is rewritten here. Articles/products are seeded in zh + en.
export const seedServices = [
  { id: "software", n: "01",
    titleZh: "軟體開發與系統維護", titleEn: "Software Development & Maintenance",
    bodyZh: "為團隊開發網站與手機應用，也照顧已經在跑的系統。想導入 AI 時，我們先從日常工作裡最花時間的那一步開始看。",
    bodyEn: "We build websites and apps for teams, and look after the systems already running. When AI comes in, we start from the most time-consuming step in daily work.",
    faqsZh: [
      ["可以分階段改版嗎？", "可以。先確認要保留的內容、網址與功能，再依優先順序分段上線、測試、切換。"],
      ["如何串接既有系統？", "先確認 API、資料欄位與權限，再約定更新頻率、出錯時的處理方式與後續維護分工。"],
      ["洽詢前要準備什麼？", "有網站的話先提供網址，再說明使用對象、想改的地方與預計上線時間。"]],
    faqsEn: [
      ["Can we rebuild in phases?", "Yes. We first agree what content, URLs and features to keep, then ship in priority order, testing each step."],
      ["How do you connect to existing systems?", "We start with the API, fields and permissions, then agree update frequency, error handling and who maintains what."],
      ["What should we prepare before a quote?", "Share your current site URL if you have one, who uses it, what you want to change, and your target launch date."]] },
  { id: "app", n: "02",
    titleZh: "App 開發", titleEn: "App Development",
    bodyZh: "開發 iOS 與 Android App，也協助測試與上架。先了解使用者與裝置，再規劃流程、後台串接與版本更新。",
    bodyEn: "We build iOS and Android apps and help with testing and store submission. We start from users and devices, then plan the flow, admin integration and updates.",
    faqsZh: [
      ["適合做 App 還是行動網站？", "先看使用頻率與需要的手機功能，再比較安裝門檻與長期維護成本，一起決定。"],
      ["原生或跨平台怎麼選？", "原生可用 Swift 或 Kotlin；跨平台可評估 Flutter 或 React Native，取決於裝置功能與維護方式。"],
      ["如何測試與上架？", "先確認支援的裝置與系統版本，完成測試後，一起準備商店資料與送審帳號。"]],
    faqsEn: [
      ["App or mobile website?", "It depends on usage frequency and the phone features you need. We compare install friction and long-term cost together."],
      ["Native or cross-platform?", "Native with Swift or Kotlin, or cross-platform with Flutter or React Native — decided by device features and maintenance."],
      ["How do testing and submission work?", "We confirm supported devices and OS versions, test, then prepare store listings and submission accounts together."]] },
  { id: "ai", n: "03",
    titleZh: "AI 導入", titleEn: "AI Adoption",
    bodyZh: "先評估 AI 能幫上什麼忙，再把合適的功能接進現有軟體。先釐清想改善的工作、資料限制與驗收方式。",
    bodyEn: "We first assess where AI can actually help, then connect the right features into your existing software — starting from the work to improve, data limits and acceptance criteria.",
    faqsZh: [
      ["怎麼判斷是否適合導入？", "先挑一個範圍小、可驗證的需求，確認目標、可用資料與可接受的誤差，再決定是否擴大。"],
      ["怎麼評估品質？", "先和熟悉業務的人訂好驗收標準，再檢查結果是否穩定、容易錯在哪裡、哪些情況需要人工覆核。"],
      ["模型如何選擇？", "模型 API、代管服務與自建部署都可以評估，比較時看資料位置、權限控管、反應時間與成本。"]],
    faqsEn: [
      ["How do we know if AI fits?", "Start with one small, verifiable need. Confirm the goal, available data and acceptable error before scaling."],
      ["How is quality judged?", "Set acceptance criteria with someone who knows the work, then check consistency, common mistakes and when a human must review."],
      ["How is a model chosen?", "Model APIs, hosted services and self-hosting are all on the table — compared on data location, access control, latency and cost."]] },
  { id: "takeover", n: "04",
    titleZh: "系統接手維運", titleEn: "System Takeover & Maintenance",
    bodyZh: "接手既有系統，負責監控、排查異常與更新。先了解系統怎麼運作、由誰維護，再一起確認監控項目與聯絡窗口。",
    bodyEn: "We take over existing systems — monitoring, troubleshooting and updates. First we learn how the system runs and who maintains it, then agree monitoring items and contacts.",
    faqsZh: [
      ["可以接手既有系統嗎？", "可以。先看交接資料，核對程式碼、部署步驟、主機與權限，再列出交接清單、確認分工。"],
      ["如何排查異常？", "先確認何時發生、影響誰、最近改過什麼，再比對紀錄；修正後驗證恢復情形，並約定追蹤方式。"],
      ["如何約定支援範圍？", "先說清楚哪些系統需要支援，再一起約定支援時段、通知管道與變更流程。"]],
    faqsEn: [
      ["Can you take over an existing system?", "Yes. We review the handover material, check code, deployment, hosting and permissions, then list the handover and responsibilities."],
      ["How are incidents investigated?", "We confirm when it happened, who is affected and what changed recently, compare logs, verify the fix, then agree how to follow up."],
      ["How is support scope agreed?", "First list which systems need support, then agree support hours, notification channels and change process."]] }
];

export const seedPortfolio = [
  { n: "01", catZh: "官網改版", catEn: "Website Redesign", titleZh: "品牌官網改版", titleEn: "Brand Website Redesign", year: "2026" },
  { n: "02", catZh: "App 產品", catEn: "App Product", titleZh: "預約 App 上線", titleEn: "Booking App Launch", year: "2026" },
  { n: "03", catZh: "AI 導入", catEn: "AI Adoption", titleZh: "AI 客服助手導入", titleEn: "AI Support Assistant", year: "2025" },
  { n: "04", catZh: "系統維運", catEn: "Maintenance", titleZh: "舊系統接手與穩定化", titleEn: "Legacy System Takeover", year: "2025" }
];

function art(slug, zh, en) {
  return [
    { slug, lang: "zh", status: "published", ...zh },
    { slug, lang: "en", status: "published", ...en }
  ];
}
export const seedArticles = [
  ...art("website-seo-checklist", {
    title: "網站 SEO 檢查清單：上線前先對一次", excerpt: "標題、描述、關鍵字、圖片 alt、內部連結——一篇上線前 10 分鐘就能跑完的檢查清單。",
    content: "## 為什麼需要檢查清單\n\n網站上線前最容易漏的不是設計，而是 SEO 的基本欄位。標題太長、描述空白、圖片沒有 alt，搜尋引擎都看得到。\n\n## 檢查項目\n\n先看標題：是否包含主要關鍵字，長度是否在 30 到 60 字之間。再看描述：是否在 120 到 160 字之間，是否說清楚這篇文章要解決什麼問題。\n\n## 關鍵字怎麼放\n\n短尾關鍵字放在標題與第一段，長尾關鍵字放在小標與內文。不要為了塞關鍵字寫出讀不懂的句子，讀者先看懂，搜尋引擎才會跟著懂。\n\n## 圖片與連結\n\n每張圖片都要有 alt 文字，說明圖片內容。文章之間要互相連結，讓讀者與搜尋引擎都能順著主題走下去。",
    meta_title: "網站 SEO 檢查清單：上線前先對一次", meta_description: "標題、描述、關鍵字、圖片 alt、內部連結——一篇上線前 10 分鐘就能跑完的網站 SEO 檢查清單。",
    keywords_short: "網站 SEO, SEO 檢查清單, 官網 SEO", keywords_long: "網站上線前 SEO 檢查清單怎麼做, 小型工作室網站 SEO 設定, 文章 SEO 標題描述怎麼寫",
    og_title: "網站 SEO 檢查清單", og_description: "上線前 10 分鐘跑完的 SEO 檢查清單。", cover_alt: "筆記型電腦上的網站檢查清單" },
  { title: "Website SEO Checklist: Run It Before You Publish", excerpt: "Title, description, keywords, image alt text, internal links — a checklist you can run in 10 minutes before launch.",
    content: "## Why a checklist helps\n\nWhat gets missed before launch is rarely the design — it is the SEO basics. A title that is too long, an empty description, images without alt text: search engines see all of it.\n\n## What to check\n\nStart with the title: does it contain your main keyword, and is it 30 to 60 characters? Then the description: 120 to 160 characters, and does it say what problem this article solves?\n\n## Where keywords go\n\nShort-tail keywords go in the title and first paragraph; long-tail keywords go in subheadings and body text. Never write a sentence readers cannot understand just to fit a keyword in.\n\n## Images and links\n\nEvery image needs alt text describing what it shows. Link articles to each other so readers and search engines can follow a topic.",
    meta_title: "Website SEO Checklist: Run It Before You Publish", meta_description: "Title, description, keywords, image alt text, internal links — a 10-minute website SEO checklist to run before launch.",
    keywords_short: "website SEO, SEO checklist, studio SEO", keywords_long: "website SEO checklist before launch, small studio website SEO setup, how to write SEO title and description",
    og_title: "Website SEO Checklist", og_description: "A 10-minute SEO checklist to run before launch.", cover_alt: "A website checklist on a laptop" }),
  ...art("from-digital-to-ai", {
    title: "從數位轉型到 AI 轉型：工作室的第一步", excerpt: "不用一次換掉所有流程。先挑一個範圍小、可驗證的需求，做出成果再擴大。",
    content: "## 先從一個小需求開始\n\n數位轉型是把流程搬上線，AI 轉型是讓機器接手重複的工作。兩者不需要一次完成，先挑一個範圍小、可驗證的需求就好。\n\n## 怎麼挑第一個題目\n\n找團隊每天都在做、又最花時間的那一步。確認目標、可用資料與可接受的誤差，再決定要不要擴大。\n\n## 驗收比導入重要\n\n開始之前，先和熟悉業務的人訂好驗收標準。結果要怎麼算對、哪些情況需要人工覆核，都先說清楚，AI 才不會變成新的負擔。",
    meta_title: "從數位轉型到 AI 轉型：工作室的第一步", meta_description: "不用一次換掉所有流程。先挑一個範圍小、可驗證的需求，做出成果再擴大。",
    keywords_short: "數位轉型, AI 轉型, AI 導入", keywords_long: "小型工作室 AI 轉型第一步, 數位轉型到 AI 轉型怎麼做, AI 導入從哪裡開始",
    og_title: "從數位轉型到 AI 轉型", og_description: "先挑一個小需求，做出成果再擴大。", cover_alt: "團隊討論轉型計畫" },
  { title: "From Digital to AI: A Studio's First Step", excerpt: "You do not have to replace every process at once. Pick one small, verifiable need, prove it works, then scale.",
    content: "## Start with one small need\n\nDigital transformation moves processes online; AI transformation lets machines take over repetitive work. Neither has to happen all at once — pick one small, verifiable need.\n\n## How to pick the first project\n\nFind the step your team does every day that costs the most time. Confirm the goal, the data you can use and the error you can accept, then decide whether to scale.\n\n## Acceptance matters more than adoption\n\nBefore you start, set acceptance criteria with someone who knows the work. Agree what counts as correct and when a human must review, so AI does not become a new burden.",
    meta_title: "From Digital to AI: A Studio's First Step", meta_description: "You do not have to replace every process at once. Pick one small, verifiable need, prove it works, then scale.",
    keywords_short: "digital transformation, AI transformation, AI adoption", keywords_long: "small studio AI transformation first step, from digital to AI transformation, where to start AI adoption",
    og_title: "From Digital to AI", og_description: "Pick one small need, prove it, then scale.", cover_alt: "A team discussing a transformation plan" }),
  ...art("how-to-brief-a-studio", {
    title: "如何跟工作室溝通需求：洽詢前準備的三件事", excerpt: "說清楚誰會用、想改什麼、何時上線，報價與時程都會快很多。",
    content: "## 第一件：誰會用\n\n先說清楚使用者是誰。內部團隊、顧客、還是合作夥伴？使用者不同，流程與後台設計就不同。\n\n## 第二件：想改什麼\n\n列出最想改的三件事就好，不用一次寫完所有細節。優先順序清楚，工作室才能先做最有價值的部分。\n\n## 第三件：何時上線\n\n給一個預計上線時間，時程與分階段上線的安排才排得出來。有明確日期，溝通會快很多。",
    meta_title: "如何跟工作室溝通需求：洽詢前準備的三件事", meta_description: "說清楚誰會用、想改什麼、何時上線，報價與時程都會快很多。",
    keywords_short: "工作室溝通, 需求溝通, 網站報價", keywords_long: "如何跟工作室溝通網站需求, 洽詢工作室前要準備什麼, 網站報價需要提供哪些資料",
    og_title: "如何跟工作室溝通需求", og_description: "說清楚三件事，報價與時程都會快很多。", cover_alt: "客戶與工作室開會討論" },
  { title: "How to Brief a Studio: Three Things to Prepare", excerpt: "Say who will use it, what you want to change and when it must launch — quotes and timelines get much faster.",
    content: "## First: who will use it\n\nSay who the users are. Your internal team, your customers, or partners? Different users mean different flows and admin design.\n\n## Second: what you want to change\n\nList the top three things you want to change. You do not need every detail at once — clear priorities let the studio build the most valuable part first.\n\n## Third: when it must launch\n\nGive a target launch date so the schedule and phased rollout can be planned. A clear date makes the whole conversation faster.",
    meta_title: "How to Brief a Studio: Three Things to Prepare", meta_description: "Say who will use it, what you want to change and when it must launch — quotes and timelines get much faster.",
    keywords_short: "studio brief, client brief, website quote", keywords_long: "how to brief a studio for a website, what to prepare before contacting a studio, what a website quote needs",
    og_title: "How to Brief a Studio", og_description: "Three things that make quotes and timelines faster.", cover_alt: "A client meeting with a studio" })
];

function prod(slug, zh, en) {
  return [
    { slug, lang: "zh", status: "published", ...zh },
    { slug, lang: "en", status: "published", ...en }
  ];
}
export const seedProducts = [
  ...prod("studio-website-template", {
    title: "工作室官網套版", excerpt: "服務、作品、文章、產品展示一次到位，後台上架、多語系、SEO 完整設定。",
    content: "## 這個套版包含什麼\n\n首頁服務與作品區塊、文章系統、產品展示頁、聯絡區塊，全部都可以用後台管理。\n\n## 適合誰\n\n適合想快速上線、又不想從零開始的工作室與小型團隊。改一個設定檔就能換上自己的品牌名稱、聯絡方式與價格。\n\n## 沒有購物車\n\n產品只做展示，客人看到喜歡的方案，直接用頁面上的聯絡方式找你談，不經過結帳流程。",
    price_label: "$1.2K 起", contact_label: "聯絡我們聊聊",
    meta_title: "工作室官網套版｜服務、作品、文章一次到位", meta_description: "服務、作品、文章、產品展示一次到位，後台上架、多語系、SEO 完整設定。只做展示，不做購物車。",
    keywords_short: "官網套版, 工作室網站, 網站模板", keywords_long: "工作室官網套版推薦, 小型工作室網站模板, 可販售的官網套版",
    og_title: "工作室官網套版", og_description: "服務、作品、文章、產品展示一次到位。", cover_alt: "官網套版首頁示意" },
  { title: "Studio Website Template", excerpt: "Services, portfolio, articles and product showcase in one — admin, multilingual, full SEO setup.",
    content: "## What this template includes\n\nHome services and portfolio sections, an article system, product showcase pages and a contact section — all manageable from the admin.\n\n## Who it is for\n\nStudios and small teams that want to launch fast without starting from zero. Change one config file to apply your own brand name, contact details and pricing.\n\n## No shopping cart\n\nProducts are showcase only. When visitors like a plan, they reach you through the contact details on the page — no checkout flow.",
    price_label: "From $1.2K", contact_label: "Contact us",
    meta_title: "Studio Website Template | Services, Portfolio, Articles", meta_description: "Services, portfolio, articles and product showcase in one — admin, multilingual, full SEO setup. Showcase only, no cart.",
    keywords_short: "website template, studio website, website theme", keywords_long: "studio website template, small studio website theme, sellable website template",
    og_title: "Studio Website Template", og_description: "Services, portfolio, articles and showcase in one.", cover_alt: "Template home page preview" }),
  ...prod("brand-identity-kit", {
    title: "品牌識別套組", excerpt: "名稱、標語、配色、字體一次定稿，官網、社群、簡報都能直接沿用。",
    content: "## 包含什麼\n\n品牌名稱與標語、主色與輔助色、標題與內文字體建議，以及社群頭像與封面的尺寸規範。\n\n## 怎麼使用\n\n定稿後直接套用到官網設定檔，整站配色與字體一次更新，不用逐頁修改。",
    price_label: "$0.8K 起", contact_label: "聯絡我們聊聊",
    meta_title: "品牌識別套組｜名稱、配色、字體一次定稿", meta_description: "名稱、標語、配色、字體一次定稿，官網、社群、簡報都能直接沿用。",
    keywords_short: "品牌識別, 品牌設計, 品牌套組", keywords_long: "小型工作室品牌識別套組, 品牌配色字體定稿怎麼做",
    og_title: "品牌識別套組", og_description: "名稱、配色、字體一次定稿。", cover_alt: "品牌識別色票與字體" },
  { title: "Brand Identity Kit", excerpt: "Name, tagline, colours and type, settled once — reuse them across your site, socials and decks.",
    content: "## What is included\n\nBrand name and tagline, primary and supporting colours, heading and body type recommendations, and size specs for social avatars and covers.\n\n## How to use it\n\nOnce settled, apply it to the site config and the whole site updates its colours and type at once — no page-by-page edits.",
    price_label: "From $0.8K", contact_label: "Contact us",
    meta_title: "Brand Identity Kit | Name, Colours, Type Settled Once", meta_description: "Name, tagline, colours and type, settled once — reuse them across your site, socials and decks.",
    keywords_short: "brand identity, brand design, brand kit", keywords_long: "small studio brand identity kit, how to settle brand colours and type",
    og_title: "Brand Identity Kit", og_description: "Name, colours and type, settled once.", cover_alt: "Brand colour swatches and type" }),
  ...prod("ai-content-starter", {
    title: "AI 內容啟動包", excerpt: "文章架構、關鍵字清單、SEO 檢查表一次給齊，後台照著填就能發文。",
    content: "## 包含什麼\n\n三篇範例文章架構、每篇的短尾與長尾關鍵字建議，以及上線前 SEO 檢查表。\n\n## 怎麼使用\n\n在後台新增文章時，照著架構填寫標題、內文與關鍵字，再用旁邊的 AI 優化建議面板檢查一次，就能發布。",
    price_label: "$0.5K 起", contact_label: "聯絡我們聊聊",
    meta_title: "AI 內容啟動包｜文章架構與關鍵字一次給齊", meta_description: "文章架構、關鍵字清單、SEO 檢查表一次給齊，後台照著填就能發文。",
    keywords_short: "AI 內容, 內容行銷, SEO 文章", keywords_long: "AI 內容啟動包是什麼, 工作室文章 SEO 關鍵字怎麼選",
    og_title: "AI 內容啟動包", og_description: "文章架構、關鍵字、檢查表一次給齊。", cover_alt: "內容啟動包文件示意" },
  { title: "AI Content Starter Pack", excerpt: "Article outlines, keyword lists and an SEO checklist — fill them in from the admin and publish.",
    content: "## What is included\n\nOutlines for three example articles, short-tail and long-tail keyword suggestions for each, and a pre-publish SEO checklist.\n\n## How to use it\n\nWhen you add an article in the admin, follow the outline for title, body and keywords, then check it once with the AI suggestions panel before publishing.",
    price_label: "From $0.5K", contact_label: "Contact us",
    meta_title: "AI Content Starter Pack | Outlines & Keywords Included", meta_description: "Article outlines, keyword lists and an SEO checklist — fill them in from the admin and publish.",
    keywords_short: "AI content, content marketing, SEO articles", keywords_long: "AI content starter pack, studio article SEO keywords, how to choose article keywords",
    og_title: "AI Content Starter Pack", og_description: "Outlines, keywords and checklist in one.", cover_alt: "Content starter pack documents" })
];
