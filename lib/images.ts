// Placeholder cover images — stable direct Unsplash URLs (images.unsplash.com).
// Every URL below was verified to return HTTP 200 on 2026-12-26.
// These are PLACEHOLDERS: replace them with Kuo's real work photos, team
// photos and product shots. The front site labels them as 示意圖.
const U = (id: string) => `https://images.unsplash.com/${id}?w=1200&q=80`;

export const heroImage = U("photo-1497366216548-37526070297c"); // studio office

const COVERS: Record<string, string> = {
  "website-seo-checklist": U("photo-1460925895917-afdab827c52f"), // laptop analytics
  "from-digital-to-ai": U("photo-1552664730-d307ca884978"), // team meeting
  "how-to-brief-a-studio": U("photo-1553877522-43269d4ea984"), // whiteboard meeting
  "studio-website-template": U("photo-1499951360447-b19be8fe80f5"), // laptop workspace
  "brand-identity-kit": U("photo-1558655146-9f40138edfeb"), // brand design desk
  "ai-content-starter": U("photo-1519389950473-47ba0277781c"), // team with laptops
  about: U("photo-1522071820081-009f0129c71c"), // team collaborating
  team: U("photo-1521737604893-d14cc237f11d"), // team hands together
  faq: U("photo-1454165804606-c3d57bc86b40"), // planning documents
};

export function coverFor(slug: string): string {
  return COVERS[slug] || "";
}

// Caption shown under placeholder images on the front site.
export const placeholderCaption: Record<string, string> = {
  zh: "示意圖 — 待換成實拍照片",
  en: "Placeholder image — to be replaced with real photos",
  es: "Imagen de muestra — se reemplazará con fotos reales",
  vi: "Ảnh mẫu — sẽ thay bằng ảnh thật",
};
