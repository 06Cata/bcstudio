import Image from "next/image";
import { notFound } from "next/navigation";
import { get, getSiteSettings } from "@/lib/db";
import { t } from "@/lib/data/i18n";
import { isLang, type Lang, siteUrl } from "@/lib/front";
import { mdToHtml } from "@/lib/md";
import { placeholderCaption } from "@/lib/images";

// Cached (ISR, on-demand only): served from the D1 incremental cache
// until an admin edit revalidates it (see lib/admin-actions.ts).
export const dynamic = "force-static";
export const revalidate = false;

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const it = await get("pages", slug, lang);
  if (!it) return {};
  return {
    title: it.meta_title || it.title,
    description: it.meta_description || it.excerpt,
    keywords: [it.keywords_short, it.keywords_long].filter(Boolean).join(", "),
    openGraph: { title: it.meta_title || it.title, description: it.meta_description || it.excerpt, url: `${siteUrl()}/${lang}/pages/${slug}` },
    alternates: { canonical: it.canonical_url || undefined },
    robots: it.noindex ? { index: false, follow: false } : undefined,
  };
}

export default async function StandalonePage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const l = lang as Lang;
  const it = await get("pages", slug, l);
  if (!it || it.status !== "published") notFound();
  const parent = it.parent_slug ? await get("pages", it.parent_slug, l) : null;
  return (
    <section>
      <div className="wrap">
        <p>
          <a href={`/${l}`}>{t(l, "back")}</a>
          {parent ? <> · <a href={`/${l}/pages/${parent.slug}`}>{parent.title}</a></> : null}
        </p>
        <h1 className="display" style={{ fontSize: "clamp(36px,6vw,64px)" }}>{it.title}</h1>
        {it.cover_image ? (
          <>
            <Image className="detailimg" src={it.cover_image} alt={it.cover_alt || it.title} width={1200} height={630} />
            <p className="imgnote">{placeholderCaption[l]}</p>
          </>
        ) : null}
        <div dangerouslySetInnerHTML={{ __html: mdToHtml(it.content) }} />
      </div>
    </section>
  );
}
