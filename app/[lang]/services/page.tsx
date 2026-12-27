import { notFound } from "next/navigation";
import { getSiteSettings } from "@/lib/db";
import { t } from "@/lib/data/i18n";
import { serviceGroups, services } from "@/lib/data/content";
import { pick, isLang, type Lang } from "@/lib/front";

// Full services page: the 4 groups with all 6 categories (items, prices,
// FAQs) plus the pricing tiers. The homepage only shows the 4 group cards.
// Cached (ISR, on-demand only): served from the D1 incremental cache
// until an admin edit revalidates it (see lib/admin-actions.ts).
export const dynamic = "force-static";
export const revalidate = false;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const { site } = await getSiteSettings();
  return { title: `${site.name} — ${t(lang as Lang, "navServices")}` };
}

export default async function ServicesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const l = lang as Lang;
  const { site } = await getSiteSettings();

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="kicker">{t(l, "heroKicker")}</div>
          <h1 className="display">{t(l, "ourService")}</h1>
          <p className="sub">{t(l, "servicesIntro")}</p>
        </div>
      </section>

      {serviceGroups.map((g: any, i: number) => {
        const cats = services.filter((c: any) => g.categoryIds.includes(c.id));
        return (
          <section id={`services-${g.id}`} className={i % 2 === 1 ? "rule-dot" : "rule-dash"} key={g.id}>
            <div className="wrap">
              <div className="num">{String(i + 1).padStart(2, "0")}</div>
              <h2 className="display">{pick(g.title, l)}</h2>
              <p>{pick(g.body, l)}</p>
              <div className="grid3">
                {cats.map((c: any) => (
                  <article className="card" key={c.id}>
                    <h3>{pick(c.title, l)}</h3>
                    <p>{pick(c.body, l)}</p>
                    <ul>
                      {(c.items[l] || c.items.en).map((x: string) => <li key={x}>{x}</li>)}
                    </ul>
                    {(c.priceLines[l] || c.priceLines.en || []).map((x: string) => (
                      <p className="small" key={x}><strong>{x}</strong></p>
                    ))}
                    {(c.faqs || []).map((f: any, j: number) => (
                      <details key={j}>
                        <summary>{pick(f.q, l)}</summary>
                        <p>{pick(f.a, l)}</p>
                      </details>
                    ))}
                  </article>
                ))}
              </div>
            </div>
          </section>
        );
      })}

      <section id="pricing" className="rule-dash">
        <div className="wrap">
          <h2 className="display">{t(l, "pricingTitle")}</h2>
          <div className="grid2">
            {(site.pricing || []).map((tier: any) => (
              <article className="card" key={tier.id}>
                <h3>{l === "zh" ? tier.nameZh : l === "en" ? tier.nameEn : l === "es" ? tier.nameEs : tier.nameVi}</h3>
                <div className="price">{l === "zh" ? tier.priceZh : l === "en" ? tier.priceEn : l === "es" ? tier.priceEs : tier.priceVi}</div>
                <p className="small">{l === "zh" ? tier.unitZh : l === "en" ? tier.unitEn : l === "es" ? tier.unitEs : tier.unitVi}</p>
                <ul>
                  {(l === "zh" ? tier.pointsZh : l === "en" ? tier.pointsEn : l === "es" ? tier.pointsEs : tier.pointsVi).map((x: string) => <li key={x}>{x}</li>)}
                </ul>
              </article>
            ))}
          </div>
          <p className="small">{t(l, "priceNote")}</p>
          <p>
            <a className="btn" href={`/${l}#contact`}>{t(l, "ctaStart")}</a>
          </p>
        </div>
      </section>
    </>
  );
}
