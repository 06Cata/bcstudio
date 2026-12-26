import Image from "next/image";
import { notFound } from "next/navigation";
import { get, getSiteSettings } from "@/lib/db";
import { t } from "@/lib/data/i18n";
import { isLang, type Lang, siteUrl, contactLine } from "@/lib/front";
import { mdToHtml } from "@/lib/md";
import { jsonLdProduct } from "@/lib/seo";
import { placeholderCaption } from "@/lib/images";

// Cached (ISR, on-demand only): served from the D1 incremental cache
// until an admin edit revalidates it (see lib/admin-actions.ts).
export const dynamic = "force-static";
export const revalidate = false;

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const it = await get("products", slug, lang);
  if (!it) return {};
  return {
    title: it.meta_title || it.title,
    description: it.meta_description || it.excerpt,
    keywords: [it.keywords_short, it.keywords_long].filter(Boolean).join(", "),
    openGraph: {
      title: it.og_title || it.title,
      description: it.og_description || it.excerpt,
      images: it.og_image || it.cover_image ? [it.og_image || it.cover_image] : [],
      url: `${siteUrl()}/${lang}/products/${slug}`,
    },
    alternates: { canonical: it.canonical_url || undefined },
    robots: it.noindex ? { index: false, follow: false } : undefined,
  };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const l = lang as Lang;
  const [it, { site }] = await Promise.all([get("products", slug, l), getSiteSettings()]);
  if (!it || it.status !== "published") notFound();
  const jsonLd = jsonLdProduct({ title: it.title, description: it.meta_description || it.excerpt, slug, lang: l, siteUrl: siteUrl(), priceLabel: it.price_label });
  const email = site.contactEmail || "";
  return (
    <section>
      <div className="wrap">
        <p><a href={`/${l}/products`}>{t(l, "back")}</a></p>
        <h1 className="display" style={{ fontSize: "clamp(36px,6vw,64px)" }}>{it.title}</h1>
        <p>{it.excerpt}</p>
        {it.cover_image ? (
          <>
            <Image className="detailimg" src={it.cover_image} alt={it.cover_alt || it.title} width={1200} height={630} />
            <p className="imgnote">{placeholderCaption[l]}</p>
          </>
        ) : null}
        <div dangerouslySetInnerHTML={{ __html: mdToHtml(it.content) }} />
        <hr />
        <p><strong>{it.price_label || ""}</strong></p>
        <p>{t(l, "noCart")}</p>
        <p>
          {email ? <a className="btn" href={`mailto:${email}`}>{it.contact_label || t(l, "contactCta")}</a> : <a className="btn" href={`/${l}#contact`}>{it.contact_label || t(l, "contactCta")}</a>}{" "}
          <span className="small">{contactLine(site, l)}</span>
        </p>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </div>
    </section>
  );
}
