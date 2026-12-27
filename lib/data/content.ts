// @ts-nocheck — ported verbatim from the Hono version (src/); data only.
// Site content ported from the tuned Space preview (2026-12-26) and the
// 「塵針吾倆SOP」 spreadsheet: 6 service categories consolidated into
// 4 groups, all 25 sub-items kept, 10-step process, FAQs, advantages,
// starter pages. Brand: BC Studio. Copy is plain, human wording
// (de-AI pass): say what we do, how, and what it costs from.
const L = (zh, en, es, vi) => ({ zh, en, es, vi });
const pick = (o, lang) => o?.[lang] ?? o?.en ?? o?.zh ?? "";

// ── 4 service groups (homepage) ──
export const serviceGroups = [
  { id: "brand-visual", categoryIds: ["brand-design", "print-design"],
    subs: L(["品牌／平面設計", "印刷／實體設計"], ["Brand & Graphic Design", "Print & Physical Design"], ["Diseño de marca y gráfico", "Diseño impreso y físico"], ["Thiết kế thương hiệu & đồ họa", "Thiết kế in ấn & vật phẩm"]),
    title: L("品牌與視覺", "Brand & Visual", "Marca e imagen", "Thương hiệu & hình ảnh"),
    body: L("Logo、宣傳圖、簡報，加上印刷品、禮品和展場物料。線上和實體用同一套設計。",
      "Logos, promo graphics and decks, plus print, gifts and event materials. The same design online and in print.",
      "Logo, gráficos promocionales y presentaciones, además de impresos, regalos y materiales para eventos. El mismo diseño en línea y en papel.",
      "Logo, hình quảng bá và thuyết trình, cộng ấn phẩm, quà tặng và vật phẩm sự kiện. Online và in ấn dùng chung một thiết kế.") },
  { id: "video-content", categoryIds: ["video-photo"],
    subs: L(["影音剪輯", "商品攝影"], ["Video editing", "Product photography"], ["Edición de video", "Fotografía de producto"], ["Dựng video", "Chụp ảnh sản phẩm"]),
    title: L("影音與內容", "Video & Content", "Video y contenido", "Video & nội dung"),
    body: L("剪影片、拍商品照、做社群圖文。詳細內容與價格在服務頁面。",
      "Video editing, product photography and social content. Details and prices are on the services page.",
      "Edición de video, fotografía de producto y contenido para redes. Los detalles y precios están en la página de servicios.",
      "Dựng video, chụp ảnh sản phẩm và làm nội dung mạng xã hội. Chi tiết và báo giá ở trang dịch vụ.") },
  { id: "web-systems", categoryIds: ["web-system"],
    subs: L(["網站／系統開發"], ["Website & System Development"], ["Desarrollo de sitios web y sistemas"], ["Phát triển website & hệ thống"]),
    title: L("網站與系統", "Websites & Systems", "Sitios web y sistemas", "Website & hệ thống"),
    body: L("一頁式 NT$4,000 起、商家官網 NT$15,000 起、全客製 NT$40,000 起。先做你需要的部分就好。",
      "One-page sites from NT$4,000, business websites from NT$15,000, custom work from NT$40,000. Start with what you need.",
      "Sitios de una página desde NT$4,000, sitios corporativos desde NT$15,000, trabajo a medida desde NT$40,000. Empieza con lo que necesitas.",
      "Website một trang từ NT$4,000, website doanh nghiệp từ NT$15,000, tùy chỉnh từ NT$40,000. Làm phần bạn cần trước là được.") },
  { id: "ai-marketing", categoryIds: ["ai-automation", "digital-marketing"],
    subs: L(["AI／自動化工具", "數位行銷"], ["AI & Automation Tools", "Digital Marketing"], ["Herramientas de IA y automatización", "Marketing digital"], ["Công cụ AI & tự động hóa", "Marketing số"]),
    title: L("AI 自動化與行銷", "AI Automation & Marketing", "Automatización con IA y marketing", "Tự động hóa AI & marketing"),
    body: L("LINE Bot NT$5,000 起、社群代操 NT$3,000／月起、Google Maps + Ads NT$2,000／月起。",
      "LINE bots from NT$5,000, social media management from NT$3,000 a month, Google Maps + Ads from NT$2,000 a month.",
      "Bots de LINE desde NT$5,000, gestión de redes sociales desde NT$3,000 al mes, Google Maps + Ads desde NT$2,000 al mes.",
      "LINE Bot từ NT$5,000, quản trị mạng xã hội từ NT$3,000/tháng, Google Maps + Ads từ NT$2,000/tháng.") }
];

// ── 6 service categories (services page / detail) ──
export const services = [
  { id: "brand-design",
    title: L("品牌／平面設計", "Brand & Graphic Design", "Diseño de marca y gráfico", "Thiết kế thương hiệu & đồ họa"),
    body: L("Logo、品牌識別、圖文、宣傳圖、簡報都做。先把顏色和字體定下來，之後官網、社群、簡報照同一套用，不用每次重新想。Logo NT$6,000 起，品牌識別 NT$15,000 起。",
      "Logos, brand identity, graphics, promo visuals and presentation design. We settle your colours and type first; after that your site, socials and decks all use the same set. Logos from NT$6,000, brand identity from NT$15,000.",
      "Logo, identidad de marca, gráficos, visuales promocionales y presentaciones. Primero definimos colores y tipografía; después tu sitio, redes y presentaciones usan el mismo conjunto. Logo desde NT$6,000, identidad de marca desde NT$15,000.",
      "Logo, nhận diện thương hiệu, đồ họa, hình quảng bá và thiết kế thuyết trình. Định màu sắc và phông chữ trước, sau đó website, mạng xã hội và bài thuyết trình dùng chung một bộ. Logo từ NT$6,000, nhận diện thương hiệu từ NT$15,000."),
    items: { zh: ["Logo 設計", "品牌識別", "圖文設計", "品牌延伸", "數位宣傳圖", "簡報設計"], en: ["Logo design", "Brand identity", "Graphic design", "Brand extension", "Digital promo graphics", "Presentation design"], es: ["Diseño de logo", "Identidad de marca", "Diseño gráfico", "Extensión de marca", "Gráficos promocionales digitales", "Diseño de presentaciones"], vi: ["Thiết kế logo", "Nhận diện thương hiệu", "Thiết kế đồ họa", "Mở rộng thương hiệu", "Hình ảnh quảng bá số", "Thiết kế thuyết trình"] },
    priceLines: { zh: ["Logo 設計｜NT$6,000 起", "品牌識別｜NT$15,000 起"], en: ["Logo design｜From NT$6,000", "Brand identity｜From NT$15,000"], es: ["Diseño de logo｜Desde NT$6,000", "Identidad de marca｜Desde NT$15,000"], vi: ["Thiết kế logo｜Từ NT$6,000", "Nhận diện thương hiệu｜Từ NT$15,000"] },
    faqs: [{ q: L("只有 Logo 也可以嗎？", "Can we start with just a logo?", "¿Podemos empezar solo con el logo?", "Chỉ làm logo trước được không?"), a: L("可以。先做 Logo，之後要延伸到宣傳圖、簡報或印刷品時，再沿用同一套視覺往下長。", "Yes. Start with the logo, then extend the same visual language to promo graphics, decks and print when you need them.", "Sí. Empieza con el logo y luego extiende el mismo lenguaje visual a gráficos promocionales, presentaciones e impresos cuando los necesites.", "Được. Làm logo trước, sau này cần hình ảnh quảng bá, thuyết trình hay ấn phẩm thì mở rộng cùng một ngôn ngữ hình ảnh.") }] },
  { id: "print-design",
    title: L("印刷／實體設計", "Print & Physical Design", "Diseño impreso y físico", "Thiết kế in ấn & vật phẩm"),
    body: L("名片、傳單、包裝、禮品、商品週邊、活動展場的物料都做。尺寸、材質、加工方式先確認好再設計，免得印出來跟想的不一樣。費用看數量和規格，確認後報價。",
      "Business cards, flyers, packaging, gifts, merchandise and event materials. We confirm size, material and finishing before designing, so the printed result matches what you expected. Price depends on quantity and specs; we quote once those are set.",
      "Tarjetas, volantes, empaques, regalos, merchandising y materiales para eventos. Confirmamos tamaño, material y acabados antes de diseñar, para que lo impreso salga como esperabas. El precio depende de cantidad y especificaciones; cotizamos cuando estén definidas.",
      "Danh thiếp, tờ rơi, bao bì, quà tặng, sản phẩm phụ kiện và vật phẩm sự kiện đều làm. Xác nhận kích thước, chất liệu và gia công trước khi thiết kế, để in ra đúng như mong đợi. Giá tùy số lượng và quy cách, chốt xong mới báo giá."),
    items: { zh: ["印刷品設計", "禮品設計", "商品週邊", "活動展場物料"], en: ["Print design", "Gift design", "Merchandise", "Event & exhibition materials"], es: ["Diseño impreso", "Diseño de regalos", "Merchandising", "Materiales para eventos y exposiciones"], vi: ["Thiết kế in ấn", "Thiết kế quà tặng", "Sản phẩm phụ kiện", "Vật phẩm sự kiện & triển lãm"] },
    priceLines: { zh: [], en: [], es: [], vi: [] },
    faqs: [{ q: L("印刷費用怎麼算？", "How is printing priced?", "¿Cómo se cobra la impresión?", "Chi phí in ấn tính thế nào?"), a: L("印刷費用依數量、尺寸、材質與加工方式估算，確認規格後再報給你。", "Printing is estimated by quantity, size, material and finishing — we quote once your specs are confirmed.", "La impresión se estima por cantidad, tamaño, material y acabados: cotizamos cuando confirmas las especificaciones.", "In ấn ước tính theo số lượng, kích thước, chất liệu và gia công; chốt quy cách xong chúng tôi sẽ báo giá.") }] },
  { id: "video-photo",
    title: L("影音／攝影", "Video & Photography", "Video y fotografía", "Video & nhiếp ảnh"),
    body: L("剪影片、拍商品照、做社群圖文。有現成素材就直接剪，沒有的話商品攝影可以一起安排。剪輯 NT$3,000／支起，商品攝影 NT$400／件起，社群圖文 NT$800／則起。",
      "Video editing, product photography and social content. Send us your footage and we cut it; if you have none, we can shoot the product photos too. Editing from NT$3,000 per video, product photos from NT$400 per item, social posts from NT$800 each.",
      "Edición de video, fotografía de producto y contenido para redes. Si ya tienes material, lo editamos; si no, también hacemos las fotos del producto. Edición desde NT$3,000 por video, fotos de producto desde NT$400 por pieza, publicaciones sociales desde NT$800 cada una.",
      "Dựng video, chụp ảnh sản phẩm và làm nội dung mạng xã hội. Có sẵn tư liệu thì dựng luôn; chưa có thì chụp ảnh sản phẩm cùng lúc. Dựng video từ NT$3,000/video, chụp sản phẩm từ NT$400/món, bài đăng mạng xã hội từ NT$800/bài."),
    items: { zh: ["影音剪輯", "商品攝影", "社群圖文行銷"], en: ["Video editing", "Product photography", "Social content marketing"], es: ["Edición de video", "Fotografía de producto", "Marketing de contenido social"], vi: ["Dựng video", "Chụp ảnh sản phẩm", "Marketing nội dung mạng xã hội"] },
    priceLines: { zh: ["影音剪輯｜NT$3,000／支起", "商品攝影｜NT$400／件起", "社群圖文｜NT$800／則起"], en: ["Video editing｜From NT$3,000 / video", "Product photography｜From NT$400 / item", "Social content｜From NT$800 / post"], es: ["Edición de video｜Desde NT$3,000 / video", "Fotografía de producto｜Desde NT$400 / pieza", "Contenido social｜Desde NT$800 / publicación"], vi: ["Dựng video｜Từ NT$3,000 / video", "Chụp ảnh sản phẩm｜Từ NT$400 / món", "Nội dung mạng xã hội｜Từ NT$800 / bài"] },
    faqs: [{ q: L("素材要自己準備嗎？", "Do we prepare our own footage?", "¿Preparamos nuestro propio material?", "Tự chuẩn bị tư liệu được không?"), a: L("有現成素材可以直接剪；需要拍攝的話，商品攝影可以一起安排，拍完直接進剪輯與社群圖文。", "Existing footage works fine. If you need a shoot, product photography can be arranged and flow straight into editing and social content.", "El material existente funciona bien. Si necesitas una sesión, la fotografía de producto se puede organizar y pasar directo a edición y contenido social.", "Có sẵn tư liệu thì dựng trực tiếp; cần chụp thì sắp xếp chụp sản phẩm, chụp xong vào dựng và làm nội dung mạng xã hội luôn.") }] },
  { id: "web-system",
    title: L("網站／系統開發", "Websites & Systems", "Sitios web y sistemas", "Website & hệ thống"),
    body: L("一頁式網站 NT$4,000 起，商家官網 NT$15,000 起，要做到系統就全客製，NT$40,000 起。預算有限先做小的，之後再往上加。多渠道行銷／銷售儀表版也可以做。",
      "One-page sites from NT$4,000, business websites from NT$15,000, and fully custom websites or systems from NT$40,000. Start small if the budget is tight and add more later. Multi-channel marketing and sales dashboards too.",
      "Sitios de una página desde NT$4,000, sitios corporativos desde NT$15,000 y sitios o sistemas totalmente a medida desde NT$40,000. Si el presupuesto es justo, empieza con algo chico y agrega después. También paneles multicanal de marketing y ventas.",
      "Website một trang từ NT$4,000, website doanh nghiệp từ NT$15,000, website hoặc hệ thống tùy chỉnh hoàn toàn từ NT$40,000. Ngân sách ít thì làm nhỏ trước, sau này bổ sung thêm. Bảng điều khiển marketing/bán hàng đa kênh cũng làm được."),
    items: { zh: ["一頁式網站", "商家官網", "全客製網站／系統", "多渠道行銷／銷售儀表版"], en: ["One-page websites", "Business websites", "Custom websites / systems", "Multi-channel marketing / sales dashboards"], es: ["Sitios de una página", "Sitios corporativos", "Sitios / sistemas a medida", "Paneles multicanal de marketing / ventas"], vi: ["Website một trang", "Website doanh nghiệp", "Website / hệ thống tùy chỉnh", "Bảng điều khiển marketing / bán hàng đa kênh"] },
    priceLines: { zh: ["一頁式網站｜NT$4,000 起", "商家官網｜NT$15,000 起", "全客製網站／系統｜NT$40,000 起"], en: ["One-page website｜From NT$4,000", "Business website｜From NT$15,000", "Custom website / system｜From NT$40,000"], es: ["Sitio de una página｜Desde NT$4,000", "Sitio corporativo｜Desde NT$15,000", "Sitio / sistema a medida｜Desde NT$40,000"], vi: ["Website một trang｜Từ NT$4,000", "Website doanh nghiệp｜Từ NT$15,000", "Website / hệ thống tùy chỉnh｜Từ NT$40,000"] },
    faqs: [{ q: L("先做一頁式，之後能擴充嗎？", "Can a one-page site grow later?", "¿Un sitio de una página puede crecer después?", "Làm website một trang trước, sau này mở rộng được không?"), a: L("可以。先用一頁式把最重要的訊息上線，之後再擴成完整官網或加上系統功能，不用重做。", "Yes. Launch the essentials as a one-pager first, then expand into a full site or add system features without starting over.", "Sí. Lanza primero lo esencial en una página y luego amplíalo a un sitio completo o agrega funciones de sistema sin empezar de cero.", "Được. Đưa thông tin quan trọng nhất lên một trang trước, sau này mở rộng thành website hoàn chỉnh hoặc thêm tính năng hệ thống, không cần làm lại.") }] },
  { id: "ai-automation",
    title: L("AI／自動化工具", "AI & Automation Tools", "Herramientas de IA y automatización", "Công cụ AI & tự động hóa"),
    body: L("LINE Bot NT$5,000 起，也做 Email AI 小助理、AI 工作流程、客製管理系統和 Notion 建置。先跟我們說你每天重複做什麼，挑一步先自動化，有用再擴大。",
      "LINE bots from NT$5,000, plus an email AI assistant, AI workflows, custom management systems and Notion setup. Tell us what you repeat every day; we automate one step first and expand if it helps.",
      "Bots de LINE desde NT$5,000, además de asistente de correo con IA, flujos con IA, sistemas de gestión a medida y configuración de Notion. Cuéntanos qué repites cada día; automatizamos un paso primero y ampliamos si sirve.",
      "LINE Bot từ NT$5,000, ngoài ra còn trợ lý email AI, quy trình AI, hệ thống quản lý tùy chỉnh và xây dựng Notion. Kể cho chúng tôi việc bạn lặp lại mỗi ngày; tự động hóa một bước trước, thấy hiệu quả rồi mở rộng."),
    items: { zh: ["LINE Bot", "Email AI 小助理", "AI 工作流程自動化", "客製管理系統", "Notion 系統建置"], en: ["LINE Bot", "Email AI assistant", "AI workflow automation", "Custom management systems", "Notion system setup"], es: ["Bot de LINE", "Asistente de correo con IA", "Automatización de flujos con IA", "Sistemas de gestión a medida", "Configuración de Notion"], vi: ["LINE Bot", "Trợ lý email AI", "Tự động hóa quy trình AI", "Hệ thống quản lý tùy chỉnh", "Xây dựng hệ thống Notion"] },
    priceLines: { zh: ["LINE Bot｜NT$5,000 起", "AI 工作流程自動化｜NT$15,000 起", "Notion 系統建置｜NT$10,000 起"], en: ["LINE Bot｜From NT$5,000", "AI workflow automation｜From NT$15,000", "Notion system setup｜From NT$10,000"], es: ["Bot de LINE｜Desde NT$5,000", "Automatización de flujos con IA｜Desde NT$15,000", "Configuración de Notion｜Desde NT$10,000"], vi: ["LINE Bot｜Từ NT$5,000", "Tự động hóa quy trình AI｜Từ NT$15,000", "Xây dựng hệ thống Notion｜Từ NT$10,000"] },
    faqs: [{ q: L("不知道從哪裡開始自動化？", "Not sure where to start automating?", "¿No sabes por dónde empezar a automatizar?", "Chưa biết bắt đầu tự động hóa từ đâu?"), a: L("先聊聊你每天重複做的事，挑一個範圍小、看得到效果的先做，確認有用再擴大。", "Tell us what you repeat every day. We start with one small, visible win, then expand once it proves itself.", "Cuéntanos qué repites cada día. Empezamos con un logro pequeño y visible, y ampliamos cuando demuestre su valor.", "Hãy kể những việc bạn lặp lại mỗi ngày, chọn một việc nhỏ, thấy hiệu quả trước rồi mới mở rộng.") }] },
  { id: "digital-marketing",
    title: L("數位行銷", "Digital Marketing", "Marketing digital", "Marketing số"),
    body: L("Google Maps + Ads NT$2,000／月起，另加廣告費 15%，廣告費付給平台。社群代操 NT$3,000／月起。先把商家資訊和落地頁弄好，再決定廣告預算花多少。",
      "Google Maps + Ads from NT$2,000 a month plus 15% of ad spend, with ad spend paid to the platform. Social media management from NT$3,000 a month. We fix your business profile and landing page first, then decide the ad budget.",
      "Google Maps + Ads desde NT$2,000 al mes más 15% de la inversión publicitaria, que se paga a la plataforma. Gestión de redes sociales desde NT$3,000 al mes. Primero dejamos bien tu perfil de negocio y tu página de destino; después decidimos el presupuesto de publicidad.",
      "Google Maps + Ads từ NT$2,000/tháng cộng 15% chi phí quảng cáo, chi phí quảng cáo trả cho nền tảng. Quản trị mạng xã hội từ NT$3,000/tháng. Chỉnh thông tin doanh nghiệp và trang đích trước, rồi mới quyết ngân sách quảng cáo."),
    items: { zh: ["Google Maps + Ads", "社群代操", "廣告投放"], en: ["Google Maps + Ads", "Social media management", "Ad campaigns"], es: ["Google Maps + Ads", "Gestión de redes sociales", "Campañas publicitarias"], vi: ["Google Maps + Ads", "Quản trị mạng xã hội", "Chạy quảng cáo"] },
    priceLines: { zh: ["Google Maps + Ads｜NT$2,000／月起＋廣告費 15%", "社群代操｜NT$3,000／月起"], en: ["Google Maps + Ads｜From NT$2,000/mo + 15% of ad spend", "Social media management｜From NT$3,000/mo"], es: ["Google Maps + Ads｜Desde NT$2,000/mes + 15% de la inversión publicitaria", "Gestión de redes sociales｜Desde NT$3,000/mes"], vi: ["Google Maps + Ads｜Từ NT$2,000/tháng + 15% chi phí quảng cáo", "Quản trị mạng xã hội｜Từ NT$3,000/tháng"] },
    faqs: [{ q: L("廣告預算要準備多少？", "How much ad budget do we need?", "¿Cuánto presupuesto publicitario necesitamos?", "Cần chuẩn bị ngân sách quảng cáo bao nhiêu?"), a: L("Google Maps + Ads NT$2,000／月起，另加廣告費 15%，廣告費另付給平台。實際廣告預算依產業、地區與目標估算，服務費與廣告費分開列清楚。", "Google Maps + Ads starts at NT$2,000/mo plus 15% of ad spend, with ad spend paid to the platform. Your actual budget depends on industry, area and goals; service fees and ad spend are listed separately.", "Google Maps + Ads desde NT$2,000/mes más 15% de la inversión publicitaria, pagada a la plataforma. Tu presupuesto real depende del sector, la zona y las metas; honorarios e inversión se detallan por separado.", "Google Maps + Ads từ NT$2,000/tháng cộng 15% chi phí quảng cáo, chi phí quảng cáo trả cho nền tảng. Ngân sách thực tế tùy ngành, khu vực và mục tiêu; phí dịch vụ và chi phí quảng cáo liệt kê riêng.") }] }
];

// ── Advantages (why work with us) ──
export const advantages = [
  { title: L("按需求與預算上雲", "Cloud, sized to your needs and budget", "Nube según tus necesidades y presupuesto", "Lên đám mây theo nhu cầu và ngân sách"),
    body: L("依需求與預算設計程式，自動部署上雲，之後要改不用等太久。",
      "We design the code around your needs and budget, deploy it to the cloud automatically, and keep later changes quick — no long waits.",
      "Diseñamos el código según tus necesidades y presupuesto, lo desplegamos en la nube de forma automática y los cambios posteriores no tardan.",
      "Thiết kế code theo nhu cầu và ngân sách của bạn, tự động triển khai lên đám mây, sau này cần sửa cũng không phải chờ lâu.") },
  { title: L("先訪談，再設計資料庫", "Interview first, then design the database", "Primero entrevistamos, luego diseñamos la base de datos", "Phỏng vấn trước, rồi mới thiết kế cơ sở dữ liệu"),
    body: L("先訪談再設計：依需求規劃資料庫與系統架構，把維運也考慮進去。",
      "We interview first, then design: the database and system architecture are planned around your needs, with maintenance thought through from the start.",
      "Primero entrevistamos y luego diseñamos: la base de datos y la arquitectura del sistema se planifican según tus necesidades, pensando en el mantenimiento desde el inicio.",
      "Phỏng vấn trước rồi mới thiết kế: cơ sở dữ liệu và kiến trúc hệ thống được hoạch định theo nhu cầu của bạn, tính cả việc vận hành về sau.") },
  { title: L("防火牆與 IP 管制", "Firewall and IP controls", "Firewall y control de IP", "Tường lửa và kiểm soát IP"),
    body: L("依需求與預算架設防火牆、限定 IP 存取，幫你把門鎖好。",
      "We set up a firewall and restrict access by IP, sized to your needs and budget — keeping the door locked for everyone else.",
      "Instalamos un firewall y limitamos el acceso por IP, según tus necesidades y presupuesto, para que la puerta quede bien cerrada.",
      "Dựng tường lửa và giới hạn truy cập theo IP, theo nhu cầu và ngân sách của bạn — khóa cửa cẩn thận giúp bạn.") }
];

// ── 10-step cooperation process (no step numbers shown on the front) ──
// 9 steps: 06 提案／測試 + 07 修改調整 merged into one
// 「提案測試與修改」 (review, test and revise in a single pass), and
// every body shortened to one short line. 3 rows of 3 in the snake.
export const processSteps = [
  { title: L("需求諮詢", "Consultation", "Consulta", "Tư vấn nhu cầu"), body: L("先聊想做什麼、預算多少。", "What you want to make, and your budget.", "Qué quieres hacer y tu presupuesto.", "Bạn muốn làm gì, và ngân sách bao nhiêu.") },
  { title: L("需求確認", "Requirements", "Requisitos", "Xác nhận nhu cầu"), body: L("內容、範圍與優先順序寫清楚。", "Scope, range and priorities in writing.", "Alcance, prioridades y orden por escrito.", "Ghi rõ nội dung, phạm vi, thứ tự ưu tiên.") },
  { title: L("提案／報價", "Proposal & Quote", "Propuesta y cotización", "Đề xuất / Báo giá"), body: L("做法、時程與報價一次列清。", "Approach, timeline and price, all listed.", "Enfoque, cronograma y precio en una lista.", "Cách làm, tiến độ và báo giá rõ ràng.") },
  { title: L("簽約／排程", "Contract & Schedule", "Contrato y cronograma", "Ký kết / Lên lịch"), body: L("簽約排程，重要節點先約好。", "Sign, then lock in schedule and milestones.", "Firmamos y fijamos fechas e hitos clave.", "Ký kết, xếp lịch và hẹn các mốc quan trọng.") },
  { title: L("設計／開發", "Design & Build", "Diseño y desarrollo", "Thiết kế / Phát triển"), body: L("依排程進行，進度隨時看得到。", "Built on schedule, progress always visible.", "Avanza según el plan, con progreso visible.", "Làm theo lịch, tiến độ luôn thấy được.") },
  { title: L("提案測試與修改", "Review & Revise", "Revisión y ajustes", "Duyệt & chỉnh sửa"), body: L("初版給你試用，依回饋調整。", "Try the first version, we revise on feedback.", "Prueba la primera versión, ajustamos según tu opinión.", "Dùng thử bản đầu tiên, chỉnh theo góp ý.") },
  { title: L("驗收", "Acceptance", "Aceptación", "Nghiệm thu"), body: L("逐項核對清單，都到位才完成。", "Checked item by item before sign-off.", "Revisión punto por punto antes de cerrar.", "Đối chiếu từng mục, đủ hết mới xong.") },
  { title: L("交付／上線", "Delivery & Launch", "Entrega y lanzamiento", "Bàn giao / Ra mắt"), body: L("檔案交給你，或網站正式上線。", "Files handed over, or the site goes live.", "Archivos entregados o sitio en vivo.", "Bàn giao tệp, hoặc website ra mắt.") },
  { title: L("後續維護", "Ongoing Support", "Soporte continuo", "Bảo trì tiếp nối"), body: L("上線後要改要加，傳訊息就好。", "Need changes later? Just message us.", "¿Cambios después? Solo escríbenos.", "Cần sửa hay thêm sau này, cứ nhắn tin.") }
];

// ── FAQs ──
export const faqs = [
  { q: L("報價怎麼算？", "How does pricing work?", "¿Cómo se calculan los precios?", "Báo giá tính thế nào?"),
    a: L("起價寫在服務頁面：一頁式網站 NT$4,000 起、商家官網 NT$15,000 起、全客製網站／系統 NT$40,000 起、Logo NT$6,000 起、LINE Bot NT$5,000 起、社群代操 NT$3,000／月起、Google Maps + Ads NT$2,000／月起＋廣告費 15%。未稅，主機、網域、廣告費、LINE／Notion 訂閱另計。最後多少錢，提案裡會逐項列出來；印刷看數量、尺寸、材質和加工方式。",
      "Starting prices are on the services page: one-page sites from NT$4,000, business websites from NT$15,000, custom websites/systems from NT$40,000, logos from NT$6,000, LINE bots from NT$5,000, social media management from NT$3,000 a month, Google Maps + Ads from NT$2,000 a month plus 15% of ad spend. Prices exclude tax; hosting, domains, ad spend and LINE/Notion subscriptions are separate. The final amount is itemised in the proposal; print is estimated by quantity, size, material and finishing.",
      "Los precios desde están en la página de servicios: sitios de una página desde NT$4,000, sitios corporativos desde NT$15,000, sitios/sistemas a medida desde NT$40,000, logo desde NT$6,000, bots de LINE desde NT$5,000, gestión de redes desde NT$3,000 al mes, Google Maps + Ads desde NT$2,000 al mes más 15% de la inversión publicitaria. Sin impuestos; hosting, dominios, inversión publicitaria y suscripciones de LINE/Notion son aparte. El monto final se detalla en la propuesta; la impresión se estima por cantidad, tamaño, material y acabados.",
      "Giá khởi điểm nằm ở trang dịch vụ: website một trang từ NT$4,000, website doanh nghiệp từ NT$15,000, website/hệ thống tùy chỉnh từ NT$40,000, logo từ NT$6,000, LINE Bot từ NT$5,000, quản trị mạng xã hội từ NT$3,000/tháng, Google Maps + Ads từ NT$2,000/tháng cộng 15% chi phí quảng cáo. Chưa gồm thuế; hosting, tên miền, chi phí quảng cáo và gói LINE/Notion tính riêng. Số tiền cuối cùng liệt kê từng mục trong đề xuất; in ấn ước tính theo số lượng, kích thước, chất liệu và gia công.") },
  { q: L("可以修改幾次？", "How many revisions are included?", "¿Cuántas revisiones incluye?", "Được sửa mấy lần?"),
    a: L("修改範圍與次數會在提案／報價時先約定，寫進合作內容裡。初版提出後依你的回饋調整，超出約定範圍的新增需求會另外確認。",
      "Revision scope is agreed in the proposal and written into the engagement. We refine from your feedback on the first version; anything beyond the agreed scope is confirmed separately.",
      "El alcance de revisiones se acuerda en la propuesta y queda escrito en el compromiso. Refinamos según tus comentarios sobre la primera versión; lo que supere el alcance acordado se confirma por separado.",
      "Phạm vi và số lần sửa thỏa thuận trong đề xuất/báo giá và ghi vào nội dung hợp tác. Bản đầu tiên đưa ra sẽ điều chỉnh theo phản hồi; nhu cầu phát sinh ngoài phạm vi thỏa thuận sẽ xác nhận riêng.") },
  { q: L("大概需要多久？", "How long does it take?", "¿Cuánto tiempo toma?", "Mất khoảng bao lâu?"),
    a: L("依項目大小不同：單一設計或一頁式網站較快，完整官網、系統或自動化流程需要多一點時間。諮詢後會在提案裡給你明確時程。",
      "It depends on size — a single design or one-page site is faster; a full website, system or automation flow takes longer. You get a clear timeline in the proposal.",
      "Depende del tamaño: un diseño suelto o un sitio de una página es más rápido; un sitio completo, un sistema o un flujo de automatización toma más tiempo. Recibes un cronograma claro en la propuesta.",
      "Tùy quy mô: một thiết kế đơn lẻ hoặc website một trang sẽ nhanh hơn; website hoàn chỉnh, hệ thống hay quy trình tự động hóa cần nhiều thời gian hơn. Sau tư vấn, đề xuất sẽ cho bạn tiến độ rõ ràng.") },
  { q: L("交付方式是什麼？", "How is work delivered?", "¿Cómo se entrega el trabajo?", "Bàn giao bằng cách nào?"),
    a: L("設計類交付原始檔與輸出檔；網站與系統正式上線並說明後台使用方式；影音交付成片檔案。交付清單會在驗收時逐項核對。",
      "Design work comes with source and export files; websites and systems go live with an admin walkthrough; video is delivered as finished files. The delivery list is checked item by item at acceptance.",
      "El diseño se entrega con archivos fuente y exportados; sitios y sistemas salen en vivo con una guía del panel; el video se entrega como archivos terminados. La lista de entrega se revisa punto por punto en la aceptación.",
      "Thiết kế bàn giao tệp gốc và tệp xuất; website và hệ thống chính thức ra mắt kèm hướng dẫn trang quản trị; video bàn giao tệp thành phẩm. Danh sách bàn giao đối chiếu từng mục khi nghiệm thu.") }
];

// ── Portfolio (6 categories, titles only — no invented case studies) ──
// Each item belongs to one of the 6 service categories (categoryId), so
// the homepage can show each service group's related work beneath it.
export const portfolio = [
  { categoryId: "brand-design", cat: L("品牌／平面", "Brand / Graphic", "Marca / Gráfico", "Thương hiệu / Đồ họa"), title: L("品牌識別與平面設計", "Brand Identity & Graphic Design", "Identidad de marca y diseño gráfico", "Nhận diện thương hiệu & thiết kế đồ họa") },
  { categoryId: "video-photo", cat: L("影音／攝影", "Video / Photo", "Video / Foto", "Video / Ảnh"), title: L("影音剪輯與商品攝影", "Video Editing & Product Photography", "Edición de video y fotografía de producto", "Dựng video & chụp ảnh sản phẩm") },
  { categoryId: "print-design", cat: L("印刷／實體", "Print / Physical", "Impreso / Físico", "In ấn / Vật phẩm"), title: L("印刷品與活動物料", "Print & Event Materials", "Impresos y materiales para eventos", "Ấn phẩm & vật phẩm sự kiện") },
  { categoryId: "web-system", cat: L("網站／系統", "Web / Systems", "Web / Sistemas", "Web / Hệ thống"), title: L("商家官網與 Web 系統", "Business Websites & Web Systems", "Sitios corporativos y sistemas web", "Website doanh nghiệp & hệ thống web") },
  { categoryId: "ai-automation", cat: L("AI／自動化", "AI / Automation", "IA / Automatización", "AI / Tự động hóa"), title: L("AI 工具與流程自動化", "AI Tools & Workflow Automation", "Herramientas de IA y automatización de flujos", "Công cụ AI & tự động hóa quy trình") },
  { categoryId: "digital-marketing", cat: L("數位行銷", "Digital Marketing", "Marketing digital", "Marketing số"), title: L("Google Maps + Ads 與社群代操", "Google Maps + Ads & Social Media", "Google Maps + Ads y redes sociales", "Google Maps + Ads & mạng xã hội") }
];

// ── Default top menu (admin can rename / sort / hide / add subpages) ──
// targetType: "services" (home anchor, target = group id), "section" (home
// anchor, target = section id), "page" (standalone page slug), "articles",
// "products", "external" (target = full URL).
export const defaultNav = [
  { id: "nav-services", targetType: "services", target: "", sort: 1, visible: true,
    label: L("服務項目", "Services", "Servicios", "Dịch vụ"),
    children: [
      { id: "nav-group-brand-visual", targetType: "services", target: "brand-visual", sort: 1, visible: true, label: L("品牌與視覺", "Brand & Visual", "Marca e imagen", "Thương hiệu & hình ảnh") },
      { id: "nav-group-video-content", targetType: "services", target: "video-content", sort: 2, visible: true, label: L("影音與內容", "Video & Content", "Video y contenido", "Video & nội dung") },
      { id: "nav-group-web-systems", targetType: "services", target: "web-systems", sort: 3, visible: true, label: L("網站與系統", "Websites & Systems", "Sitios web y sistemas", "Website & hệ thống") },
      { id: "nav-group-ai-marketing", targetType: "services", target: "ai-marketing", sort: 4, visible: true, label: L("AI 自動化與行銷", "AI Automation & Marketing", "Automatización con IA y marketing", "Tự động hóa AI & marketing") } ] },
  // Homepage has no separate work section any more (services + works are
  // merged into one section, id "services") — the work nav item points
  // there; stored D1 menus are retargeted at read time in lib/db.ts.
  { id: "nav-work", targetType: "section", target: "services", sort: 2, visible: true, label: L("作品案例", "Work", "Trabajos", "Dự án"), children: [] },
  { id: "nav-about", targetType: "page", target: "about", sort: 3, visible: true, label: L("關於我們", "About", "Nosotros", "Về chúng tôi"),
    children: [ { id: "nav-team", targetType: "page", target: "team", sort: 1, visible: true, label: L("團隊介紹", "Our Team", "Nuestro equipo", "Đội ngũ") } ] },
  { id: "nav-process", targetType: "section", target: "process", sort: 4, visible: true, label: L("合作方式", "Working With Us", "Trabajar con nosotros", "Hợp tác với chúng tôi"),
    children: [ { id: "nav-faq", targetType: "page", target: "faq", sort: 1, visible: true, label: L("常見問題", "FAQ", "Preguntas frecuentes", "Câu hỏi thường gặp") } ] },
  { id: "nav-articles", targetType: "articles", target: "", sort: 5, visible: true, label: L("文章", "Articles", "Artículos", "Bài viết"), children: [] },
  { id: "nav-products", targetType: "products", target: "", sort: 6, visible: true, label: L("產品", "Products", "Productos", "Sản phẩm"), children: [] },
  { id: "nav-contact", targetType: "section", target: "contact", sort: 7, visible: true, label: L("聯絡我們", "Contact", "Contacto", "Liên hệ"), children: [] }
];

// ── Theme colour sets (6) ──
export const themeSets = [
  { id: "biga", name: L("Biga 奶油", "Biga Cream", "Biga crema", "Biga kem"), colours: { cream: "#F2EFE9", ink: "#111111", paper: "#FBF9F4", accent: "#C8371F", muted: "#6B665E" } },
  { id: "forest", name: L("森林綠", "Forest", "Bosque", "Rừng"), colours: { cream: "#EDF0E6", ink: "#1C2A1E", paper: "#FAFBF6", accent: "#2E5E3A", muted: "#5F6B5A" } },
  { id: "ocean", name: L("海洋藍", "Ocean", "Océano", "Biển"), colours: { cream: "#E9EFF2", ink: "#12242E", paper: "#F7FAFB", accent: "#1F5C7A", muted: "#5B6B74" } },
  { id: "mono", name: L("黑白", "Mono", "Mono", "Đơn sắc"), colours: { cream: "#F4F4F2", ink: "#111111", paper: "#FFFFFF", accent: "#111111", muted: "#6E6E6E" } },
  { id: "warm", name: L("暖陶", "Warm Clay", "Arcilla", "Đất nung"), colours: { cream: "#F5EDE3", ink: "#2A1E14", paper: "#FDF9F3", accent: "#B4552D", muted: "#7A6A5C" } },
  { id: "dark", name: L("深色", "Dark", "Oscuro", "Tối"), colours: { cream: "#1B1B1A", ink: "#F2EFE9", paper: "#262625", accent: "#E05A33", muted: "#A8A29A" } }
];

// ── Quick-customise presets ──
// The Space's presets are industry presets; in this codebase they are
// expressed as service-focus presets built from the studio's own 4 groups,
// so applying one never invents services the studio does not offer.
// A preset sets the theme colours + which group leads the services section.
export const presets = [
  { id: "balanced", name: L("均衡（現況）", "Balanced (current)", "Equilibrado (actual)", "Cân bằng (hiện tại)"), theme: "biga", featuredGroup: "" },
  { id: "brand-first", name: L("品牌導向", "Brand-led", "Marca primero", "Ưu tiên thương hiệu"), theme: "warm", featuredGroup: "brand-visual" },
  { id: "web-first", name: L("網站系統導向", "Web-led", "Web primero", "Ưu tiên website"), theme: "ocean", featuredGroup: "web-systems" },
  { id: "ai-first", name: L("AI 自動化導向", "AI-led", "IA primero", "Ưu tiên AI"), theme: "forest", featuredGroup: "ai-marketing" },
  { id: "marketing-first", name: L("行銷導向", "Marketing-led", "Marketing primero", "Ưu tiên marketing"), theme: "mono", featuredGroup: "ai-marketing" }
];

// ── Starter pages (seeded into the pages table, 4 languages) ──
function page(slug, zh, en, es, vi) {
  const mk = (lang, t) => ({ slug, lang, status: "published", parent_slug: "", sort_order: 0, ...t });
  return [mk("zh", zh), mk("en", en), mk("es", es), mk("vi", vi)];
}
export const seedPages = [
  ...page("about",
    { title: "關於我們", content: "## 我們是誰\n\n我們是一間小型工作室，專注在創意視覺、網站與 AI 流程設計導入。團隊不大，所以每一個案子都由做的人直接跟你溝通。\n\n## 我們怎麼工作\n\n先確認目標與範圍，再分階段上線。每一步都看得到進度，不用等到最後才發現方向不對。\n\n## 下一步\n\n想聊聊你的案子，用頁面下方的聯絡方式找我們就好。", excerpt: "一間小型工作室，專注創意視覺、網站與 AI 流程設計導入。", meta_title: "關於我們｜工作室介紹", meta_description: "我們是一間小型工作室，幫品牌把創意視覺、網站與 AI 流程設計導入一步步做起來，先確認目標再分階段上線。", keywords_short: "關於我們, 工作室介紹", keywords_long: "BC Studio 關於我們, 小型工作室介紹" },
    { title: "About Us", content: "## Who we are\n\nWe are a small studio focused on creative visuals, websites and AI workflow design and implementation. The team is small, so you always talk directly to the people doing the work.\n\n## How we work\n\nWe agree the goal and scope first, then ship in phases. You see progress at every step instead of discovering a wrong direction at the end.\n\n## Next step\n\nWant to talk about your project? Use the contact details at the bottom of this page.", excerpt: "A small studio focused on creative visuals, websites and AI workflow design and implementation.", meta_title: "About Us | Studio Introduction", meta_description: "We are a small studio helping brands build creative visuals, websites and AI workflow design and implementation step by step, shipping in phases.", keywords_short: "about us, studio introduction", keywords_long: "BC Studio about us, small studio introduction" },
    { title: "Nosotros", content: "## Quiénes somos\n\nSomos un estudio pequeño centrado en visuales creativos, sitios web y diseño e implementación de flujos con IA. El equipo es pequeño, así que siempre hablas directo con las personas que hacen el trabajo.\n\n## Cómo trabajamos\n\nPrimero acordamos el objetivo y el alcance, y luego entregamos por fases. Ves el progreso en cada paso, en lugar de descubrir un rumbo equivocado al final.\n\n## Siguiente paso\n\n¿Quieres hablar de tu proyecto? Usa los datos de contacto al final de esta página.", excerpt: "Un estudio pequeño centrado en visuales creativos, sitios web y flujos con IA.", meta_title: "Nosotros | Presentación del estudio", meta_description: "Somos un estudio pequeño que ayuda a las marcas a construir visuales creativos, sitios web y flujos con IA paso a paso, por fases.", keywords_short: "nosotros, presentación del estudio", keywords_long: "BC Studio nosotros, presentación de estudio pequeño" },
    { title: "Về chúng tôi", content: "## Chúng tôi là ai\n\nChúng tôi là một studio nhỏ, chuyên về hình ảnh sáng tạo, website và thiết kế, triển khai quy trình AI. Đội ngũ nhỏ nên bạn luôn trao đổi trực tiếp với người làm việc cho bạn.\n\n## Cách chúng tôi làm việc\n\nThống nhất mục tiêu và phạm vi trước, rồi giao từng giai đoạn. Bạn thấy tiến độ ở mỗi bước, thay vì cuối cùng mới phát hiện đi sai hướng.\n\n## Bước tiếp theo\n\nMuốn trao đổi về dự án của bạn? Dùng thông tin liên hệ ở cuối trang này.", excerpt: "Một studio nhỏ chuyên về hình ảnh sáng tạo, website và quy trình AI.", meta_title: "Về chúng tôi | Giới thiệu studio", meta_description: "Chúng tôi là một studio nhỏ giúp thương hiệu xây dựng hình ảnh sáng tạo, website và quy trình AI từng bước, giao theo giai đoạn.", keywords_short: "về chúng tôi, giới thiệu studio", keywords_long: "BC Studio về chúng tôi, giới thiệu studio nhỏ" }),
  ...page("team",
    { title: "團隊成員", content: "## 設計\n\n負責版面、品牌視覺與使用體驗，先讓客人看懂，再讓畫面好看。\n\n## 工程\n\n負責網站、系統與後台，把設計做成真的能用的系統，並照顧上線後的維護。\n\n## 內容\n\n負責文案、SEO 關鍵字與文章架構，讓網站不只好看，也找得到。", excerpt: "設計、工程、內容三種角色，案子從頭到尾都有人負責。", meta_title: "團隊成員｜設計、工程、內容", meta_description: "設計、工程、內容三種角色，案子從頭到尾都有人負責，先讓客人看懂，再讓畫面好看。", keywords_short: "團隊成員, 設計, 工程", keywords_long: "BC Studio 團隊成員, 工作室設計工程團隊" },
    { title: "Our Team", content: "## Design\n\nLayout, brand visuals and user experience — first make it understandable, then make it beautiful.\n\n## Engineering\n\nWebsites, systems and admin tools, turning designs into working products and maintaining them after launch.\n\n## Content\n\nCopy, SEO keywords and article structure, so the site is not only good-looking but also findable.", excerpt: "Design, engineering and content — someone owns your project from start to finish.", meta_title: "Our Team | Design, Engineering, Content", meta_description: "Design, engineering and content — someone owns your project from start to finish, understandable first, beautiful second.", keywords_short: "our team, design, engineering", keywords_long: "BC Studio team, studio design engineering team" },
    { title: "Nuestro equipo", content: "## Diseño\n\nMaquetación, visuales de marca y experiencia de usuario: primero que se entienda, después que se vea bien.\n\n## Ingeniería\n\nSitios web, sistemas y herramientas de administración: convertir diseños en productos que funcionan y mantenerlos después del lanzamiento.\n\n## Contenido\n\nTextos, palabras clave SEO y estructura de artículos, para que el sitio no solo se vea bien, también se encuentre.", excerpt: "Diseño, ingeniería y contenido: alguien es responsable de tu proyecto de principio a fin.", meta_title: "Nuestro equipo | Diseño, Ingeniería, Contenido", meta_description: "Diseño, ingeniería y contenido: alguien es responsable de tu proyecto de principio a fin, primero comprensible, después bonito.", keywords_short: "nuestro equipo, diseño, ingeniería", keywords_long: "BC Studio equipo, estudio diseño ingeniería" },
    { title: "Đội ngũ", content: "## Thiết kế\n\nBố cục, hình ảnh thương hiệu và trải nghiệm người dùng — hiểu được trước, rồi mới đẹp.\n\n## Kỹ thuật\n\nWebsite, hệ thống và công cụ quản trị: biến thiết kế thành sản phẩm dùng được và bảo trì sau khi ra mắt.\n\n## Nội dung\n\nNội dung, từ khóa SEO và cấu trúc bài viết, để website không chỉ đẹp mà còn tìm được.", excerpt: "Thiết kế, kỹ thuật và nội dung — luôn có người chịu trách nhiệm cho dự án của bạn từ đầu đến cuối.", meta_title: "Đội ngũ | Thiết kế, Kỹ thuật, Nội dung", meta_description: "Thiết kế, kỹ thuật và nội dung — luôn có người chịu trách nhiệm cho dự án của bạn từ đầu đến cuối, hiểu được trước, đẹp sau.", keywords_short: "đội ngũ, thiết kế, kỹ thuật", keywords_long: "BC Studio đội ngũ, studio thiết kế kỹ thuật" }),
  ...page("faq",
    { title: "常見問題", content: "## 報價怎麼算\n\n依頁面數量、功能與多語系需求估算。先說清楚誰會用、想改什麼、何時上線，報價會快很多。\n\n## 大概需要多久\n\n小型官網通常 2–4 週，多語系與後台會再多一些時間。我們分階段上線，先上最重要的部分。\n\n## 上線後誰維護\n\n文章與產品你可以在後台自己更新；系統維護可以交給我們，也可以自己接手，我們會附交接文件。", excerpt: "報價、時程、維護——洽詢前先看這裡。", meta_title: "常見問題｜報價、時程、維護", meta_description: "報價怎麼算、大概需要多久、上線後誰維護——洽詢工作室前先看這裡，溝通會快很多。", keywords_short: "常見問題, 報價, 時程", keywords_long: "BC Studio 常見問題, 工作室報價時程維護" },
    { title: "FAQ", content: "## How pricing works\n\nIt depends on page count, features and languages. Say who will use it, what you want to change and when it must launch, and quoting gets much faster.\n\n## How long it takes\n\nA small site usually takes 2–4 weeks; multilingual and admin features add a little more. We ship in phases, most important parts first.\n\n## Who maintains it after launch\n\nYou can update articles and products yourself in the admin. System maintenance can stay with us or move to you — either way you get handover docs.", excerpt: "Pricing, timelines, maintenance — read this before contacting us.", meta_title: "FAQ | Pricing, Timelines, Maintenance", meta_description: "How pricing works, how long a site takes and who maintains it after launch — read this before contacting a studio.", keywords_short: "FAQ, pricing, timeline", keywords_long: "BC Studio FAQ, studio pricing timeline maintenance" },
    { title: "Preguntas frecuentes", content: "## Cómo se calculan los precios\n\nDepende de la cantidad de páginas, funciones e idiomas. Di quién lo usará, qué quieres cambiar y cuándo debe lanzarse, y la cotización será mucho más rápida.\n\n## Cuánto tiempo toma\n\nUn sitio pequeño suele tomar 2–4 semanas; lo multilingüe y el panel suman un poco más. Entregamos por fases, lo más importante primero.\n\n## Quién lo mantiene después del lanzamiento\n\nPuedes actualizar artículos y productos tú mismo en el panel. El mantenimiento del sistema puede quedarse con nosotros o pasar a ti; de cualquier modo recibes documentos de traspaso.", excerpt: "Precios, tiempos y mantenimiento: lee esto antes de contactarnos.", meta_title: "Preguntas frecuentes | Precios, Tiempos, Mantenimiento", meta_description: "Cómo se calculan los precios, cuánto tiempo toma un sitio y quién lo mantiene después del lanzamiento: léelo antes de contactar al estudio.", keywords_short: "preguntas frecuentes, precios, tiempos", keywords_long: "BC Studio preguntas frecuentes, estudio precios tiempos mantenimiento" },
    { title: "Câu hỏi thường gặp", content: "## Báo giá tính thế nào\n\nTùy số trang, tính năng và số ngôn ngữ. Nói rõ ai dùng, muốn thay đổi gì và khi nào ra mắt, báo giá sẽ nhanh hơn nhiều.\n\n## Mất khoảng bao lâu\n\nWebsite nhỏ thường mất 2–4 tuần; đa ngôn ngữ và trang quản trị cần thêm chút thời gian. Chúng tôi giao từng giai đoạn, phần quan trọng nhất trước.\n\n## Sau khi ra mắt ai bảo trì\n\nBạn tự cập nhật bài viết và sản phẩm trong trang quản trị. Bảo trì hệ thống có thể giao cho chúng tôi hoặc bạn tự tiếp nhận — dù thế nào cũng có tài liệu bàn giao.", excerpt: "Báo giá, tiến độ, bảo trì — đọc trước khi liên hệ.", meta_title: "Câu hỏi thường gặp | Báo giá, Tiến độ, Bảo trì", meta_description: "Báo giá tính thế nào, website mất bao lâu và sau khi ra mắt ai bảo trì — đọc trước khi liên hệ với studio.", keywords_short: "câu hỏi thường gặp, báo giá, tiến độ", keywords_long: "BC Studio câu hỏi thường gặp, studio báo giá tiến độ bảo trì" }),
  ...page("privacy",
    { title: "隱私權政策", content: "## 我們收集什麼\n\n**後台登入。** 後台使用 Google 帳號登入，我們只會看到你的 Google 帳號 Email 與姓名，用來確認你是不是後台使用者名單裡的人。不在名單裡就進不去。我們不會取得、也用不到你的 Google 密碼。\n\n**詢問單。** 你在聯絡表單留下的姓名、Email、公司與需求內容，只用來回覆你的詢問，不會賣給別人，也不會用來寄廣告。\n\n**網站統計。** Google Analytics、Google Ads 與 Google Tag Manager 只有在後台填入編號後才會啟用；目前沒有啟用，所以目前不會用這些工具收集瀏覽資料。\n\n## 我們不做的事\n\n我們不出售、出租或分享你的個人資料，也不把詢問內容交給第三方做行銷。\n\n## 資料保存與刪除\n\n詢問單與後台使用者名單保存在本站自己的資料庫裡。如果你想刪除自己的詢問資料或後台帳號，請聯絡我們（聯絡 Email 待補，補上後會更新在這裡），我們收到後會處理。\n\n## 關於這個網站\n\nBC Studio 是我們接案工作室的官方網站，同時也是可販售的網站模板示範站。本政策最後更新於 2026 年 12 月 26 日。", excerpt: "這個網站收集哪些資料、怎麼用，以及如何要求刪除。", meta_title: "隱私權政策｜BC Studio", meta_description: "BC Studio 隱私權政策：後台 Google 登入只用來確認身分，詢問單只用來回覆你的需求，資料不會販售或分享。", keywords_short: "隱私權政策, 個人資料", keywords_long: "BC Studio 隱私權政策, 網站個資保護" },
    { title: "Privacy Policy", content: "## What we collect\n\n**Admin login.** The admin signs in with a Google account. We only see your Google account email and name, used to check whether you are on the admin user list. If you are not on the list, you cannot enter. We never receive or use your Google password.\n\n**Inquiries.** The name, email, company and project details you leave in the contact form are used only to reply to your inquiry. We do not sell them or use them for advertising.\n\n**Analytics.** Google Analytics, Google Ads and Google Tag Manager only load if the admin has entered their IDs. They are not set up right now, so no browsing data is collected through them at the moment.\n\n## What we do not do\n\nWe do not sell, rent or share your personal data, and we do not hand inquiry details to third parties for marketing.\n\n## Storage and deletion\n\nInquiries and the admin user list are stored in this site's own database. To delete your inquiry or admin account, contact us (contact email to be added — this page will be updated when it is). We will handle it after receiving your request.\n\n## About this site\n\nBC Studio is our studio's official website and also a demonstration of a website template that can be sold to other owners. This policy was last updated on 26 December 2026.", excerpt: "What this site collects, how it is used, and how to ask for deletion.", meta_title: "Privacy Policy | BC Studio", meta_description: "BC Studio privacy policy: Google login for the admin only checks who you are, inquiries are only used to reply, and data is never sold or shared.", keywords_short: "privacy policy, personal data", keywords_long: "BC Studio privacy policy, website personal data protection" },
    { title: "Política de privacidad", content: "## Qué datos recogemos\n\n**Acceso al panel.** El panel se entra con una cuenta de Google. Solo vemos tu correo y tu nombre de Google, para comprobar si estás en la lista de usuarios del panel. Si no estás en la lista, no puedes entrar. Nunca recibimos ni usamos tu contraseña de Google.\n\n**Consultas.** El nombre, correo, empresa y detalles del proyecto que dejas en el formulario de contacto se usan solo para responder tu consulta. No los vendemos ni los usamos para publicidad.\n\n**Analítica.** Google Analytics, Google Ads y Google Tag Manager solo se activan si el administrador ha introducido sus identificadores. Ahora mismo no están configurados, así que no se recogen datos de navegación con ellos.\n\n## Lo que no hacemos\n\nNo vendemos, alquilamos ni compartimos tus datos personales, y no entregamos los detalles de tu consulta a terceros para marketing.\n\n## Conservación y eliminación\n\nLas consultas y la lista de usuarios del panel se guardan en la base de datos de este sitio. Para eliminar tu consulta o tu cuenta de administrador, contáctanos (correo de contacto pendiente: esta página se actualizará cuando esté). Lo gestionaremos al recibir tu solicitud.\n\n## Sobre este sitio\n\nBC Studio es el sitio oficial de nuestro estudio y también una demostración de una plantilla web que puede venderse a otros propietarios. Esta política se actualizó por última vez el 26 de diciembre de 2026.", excerpt: "Qué datos recoge este sitio, cómo se usan y cómo pedir su eliminación.", meta_title: "Política de privacidad | BC Studio", meta_description: "Política de privacidad de BC Studio: el acceso con Google solo comprueba quién eres, las consultas solo se usan para responder, y los datos nunca se venden ni se comparten.", keywords_short: "política de privacidad, datos personales", keywords_long: "BC Studio política de privacidad, protección de datos personales" },
    { title: "Chính sách bảo mật", content: "## Chúng tôi thu thập gì\n\n**Đăng nhập trang quản trị.** Trang quản trị đăng nhập bằng tài khoản Google. Chúng tôi chỉ thấy email và tên tài khoản Google của bạn, dùng để kiểm tra bạn có trong danh sách người dùng quản trị hay không. Không có trong danh sách thì không vào được. Chúng tôi không nhận và không dùng mật khẩu Google của bạn.\n\n**Yêu cầu liên hệ.** Tên, email, công ty và chi tiết dự án bạn để lại trong biểu mẫu liên hệ chỉ dùng để trả lời yêu cầu của bạn. Chúng tôi không bán và không dùng để quảng cáo.\n\n**Phân tích.** Google Analytics, Google Ads và Google Tag Manager chỉ hoạt động khi quản trị viên đã nhập mã của chúng. Hiện tại chưa cài đặt, nên chưa thu thập dữ liệu duyệt web qua các công cụ này.\n\n## Những gì chúng tôi không làm\n\nChúng tôi không bán, cho thuê hay chia sẻ dữ liệu cá nhân của bạn, và không giao chi tiết yêu cầu của bạn cho bên thứ ba để marketing.\n\n## Lưu trữ và xóa dữ liệu\n\nYêu cầu liên hệ và danh sách người dùng quản trị được lưu trong cơ sở dữ liệu của chính website này. Muốn xóa yêu cầu hoặc tài khoản quản trị của mình, hãy liên hệ với chúng tôi (email liên hệ sẽ bổ sung sau — trang này sẽ được cập nhật khi có). Chúng tôi sẽ xử lý sau khi nhận được yêu cầu.\n\n## Về website này\n\nBC Studio là website chính thức của studio chúng tôi, đồng thời là bản demo của mẫu website có thể bán cho chủ sở hữu khác. Chính sách này cập nhật lần cuối ngày 26 tháng 12 năm 2026.", excerpt: "Website này thu thập gì, dùng ra sao và cách yêu cầu xóa dữ liệu.", meta_title: "Chính sách bảo mật | BC Studio", meta_description: "Chính sách bảo mật của BC Studio: đăng nhập Google chỉ để xác minh danh tính, yêu cầu liên hệ chỉ dùng để trả lời, dữ liệu không bao giờ bị bán hay chia sẻ.", keywords_short: "chính sách bảo mật, dữ liệu cá nhân", keywords_long: "BC Studio chính sách bảo mật, bảo vệ dữ liệu cá nhân" })
];

export { pick };
