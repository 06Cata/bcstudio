import { notFound } from "next/navigation";
import { getSiteSettings } from "@/lib/db";
import { t } from "@/lib/data/i18n";
import { serviceGroups, services } from "@/lib/data/content";
import { pick, isLang, type Lang } from "@/lib/front";

// Full services page: OUR SERVICE and 合作方式 merged into ONE section
// (2026-12-27, Kuo's call — she prefers the 合作方式 layout). Each of the
// 4 groups is one bordered box in the pricing-tier style: group title, big
// starting price, unit line and bullet points on the face, with the group's
// sub-categories, items, prices and FAQs inside the same box, expandable /
// collapsible via native <details> (open by default, so nothing that was
// visible before is hidden). The separate 合作方式 heading is gone; the
// hero's OUR SERVICE is the section's heading. Pricing tiers match groups
// by id (brand-visual, video-content, web-systems, ai-marketing); if an
// admin-edited tier list ever loses an id, fall back to the same index.
// Nav anchors #services-<group> stay on the boxes. The homepage's merged
// 服務與作品 section is untouched.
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
  const tiers = site.pricing || [];

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="kicker">{t(l, "heroKicker")}</div>
          <h1 className="display">{t(l, "ourService")}</h1>
          <p className="sub">{t(l, "servicesIntro")}</p>
        </div>
      </section>

      <section id="services" className="rule-dash">
        <div className="wrap">
          <div className="grid2">
            {serviceGroups.map((g: any, i: number) => {
              const cats = services.filter((c: any) => g.categoryIds.includes(c.id));
              const tier = tiers.find((x: any) => x.id === g.id) || tiers[i];
              const price = tier ? (l === "zh" ? tier.priceZh : l === "en" ? tier.priceEn : l === "es" ? tier.priceEs : tier.priceVi) : "";
              const unit = tier ? (l === "zh" ? tier.unitZh : l === "en" ? tier.unitEn : l === "es" ? tier.unitEs : tier.unitVi) : "";
              const points = tier ? (l === "zh" ? tier.pointsZh : l === "en" ? tier.pointsEn : l === "es" ? tier.pointsEs : tier.pointsVi) : [];
              return (
                <details className="card" id={`services-${g.id}`} key={g.id} open>
                  <summary>
                    <div className="num">{String(i + 1).padStart(2, "0")}</div>
                    <h3>{pick(g.title, l)}</h3>
                    {tier && (
                      <>
                        <div className="price">{price}</div>
                        <p className="small">{unit}</p>
                        <ul>
                          {points.map((x: string) => <li key={x}>{x}</li>)}
                        </ul>
                      </>
                    )}
                    <span className="toggle-hint">
                      <span className="hint-open">{t(l, "detailsClose")}</span>
                      <span className="hint-closed">{t(l, "detailsOpen")}</span>
                    </span>
                  </summary>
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
                </details>
              );
            })}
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
