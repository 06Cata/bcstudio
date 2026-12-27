// Shared front-site helpers: localized pick, nav hrefs, contact line.
export const LANGS = ["zh", "en", "es", "vi"] as const;
export type Lang = (typeof LANGS)[number];
export const isLang = (l: string): l is Lang => (LANGS as readonly string[]).includes(l);
export const HTML_LANG: Record<string, string> = { zh: "zh-Hant", en: "en", es: "es", vi: "vi" };

export const pick = (o: any, lang: string): string => o?.[lang] ?? o?.en ?? o?.zh ?? "";

export function navHref(lang: string, it: any): string {
  switch (it.targetType) {
    case "services": return `/${lang}/services${it.target ? `#services-${it.target}` : ""}`;
    case "section": return `/${lang}#${it.target || ""}`;
    case "page": return `/${lang}/pages/${it.target}`;
    case "articles": return `/${lang}/articles`;
    case "products": return `/${lang}/products`;
    case "external": return it.target || "#";
    default: return `/${lang}`;
  }
}

export function contactLine(site: any, lang: string): string {
  const parts: string[] = [];
  if (site.contactEmail) parts.push(`Email: ${site.contactEmail}`);
  if (site.contactLine) parts.push(`LINE: ${site.contactLine}`);
  if (site.contactPhone) parts.push(`Tel: ${site.contactPhone}`);
  if (parts.length) return parts.join(" · ");
  return { zh: "聯絡方式待補", en: "Contact details to be added", es: "Datos de contacto por añadir", vi: "Thông tin liên hệ sẽ bổ sung sau" }[lang] || "聯絡方式待補";
}

export function siteUrl(): string {
  return (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}
