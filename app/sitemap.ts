import type { MetadataRoute } from "next";
import { listAll } from "@/lib/db";
import { LANGS } from "@/lib/db";
import { siteUrl } from "@/lib/front";

// Cached (ISR, on-demand only): served from the D1 incremental cache
// until an admin edit revalidates it (see lib/admin-actions.ts).
export const revalidate = false;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const urls: MetadataRoute.Sitemap = [];
  for (const lang of LANGS) {
    urls.push({ url: `${base}/${lang}`, lastModified: new Date() });
    urls.push({ url: `${base}/${lang}/services`, lastModified: new Date() });
    urls.push({ url: `${base}/${lang}/articles`, lastModified: new Date() });
    urls.push({ url: `${base}/${lang}/products`, lastModified: new Date() });
    for (const kind of ["articles", "products"] as const) {
      for (const it of await listAll(kind)) {
        if (it.lang === lang && it.status === "published") {
          urls.push({ url: `${base}/${lang}/${kind}/${it.slug}`, lastModified: new Date() });
        }
      }
    }
    for (const p of await listAll("pages")) {
      if (p.lang === lang && p.status === "published") {
        urls.push({ url: `${base}/${lang}/pages/${p.slug}`, lastModified: new Date() });
      }
    }
  }
  return urls;
}
