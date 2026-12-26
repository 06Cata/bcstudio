import Image from "next/image";
import { notFound } from "next/navigation";
import { getSiteSettings, list } from "@/lib/db";
import { t } from "@/lib/data/i18n";
import { isLang, type Lang } from "@/lib/front";

// Cached (ISR, on-demand only): served from the D1 incremental cache
// until an admin edit revalidates it (see lib/admin-actions.ts).
export const dynamic = "force-static";
export const revalidate = false;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const { site } = await getSiteSettings();
  return { title: `${t(lang, "products")} — ${site.name}`, description: site.descriptionZh };
}

export default async function ProductListPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const l = lang as Lang;
  const items = await list("products", l);
  return (
    <section>
      <div className="wrap">
        <h1 className="display">{t(l, "products")}</h1>
        <div className="grid3">
          {items.map((it) => (
            <article className="card" key={it.slug}>
              {it.cover_image ? <Image className="coverimg" src={it.cover_image} alt={it.cover_alt || it.title} width={800} height={450} /> : null}
              <h3>{it.title}</h3>
              <p className="small">{it.excerpt}</p>
              <p><strong>{it.price_label || ""}</strong> · {t(l, "showcaseOnly")}</p>
              <p><a href={`/${l}/products/${it.slug}`}>{t(l, "readMore")}</a></p>
            </article>
          ))}
          {items.length === 0 ? <p>{l === "zh" ? "尚無內容。" : "Nothing here yet."}</p> : null}
        </div>
      </div>
    </section>
  );
}
