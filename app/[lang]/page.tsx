import Image from "next/image";
import { notFound } from "next/navigation";
import { getSiteSettings, list } from "@/lib/db";
import { t } from "@/lib/data/i18n";
import { serviceGroups, services, advantages, processSteps, faqs, portfolio } from "@/lib/data/content";
import { pick, isLang, type Lang } from "@/lib/front";
import { heroImage, placeholderCaption } from "@/lib/images";
import ContactForm from "./ContactForm";
import { AdsConversion } from "@/lib/tracking";

// Cached (ISR, on-demand only): served from the D1 incremental cache
// until an admin edit revalidates it (see lib/admin-actions.ts).
export const dynamic = "force-static";
export const revalidate = false;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const { site } = await getSiteSettings();
  const title = lang === "zh" ? site.taglineZh : lang === "en" ? site.taglineEn : lang === "es" ? site.taglineEs : site.taglineVi;
  const description = lang === "zh" ? site.descriptionZh : lang === "en" ? site.descriptionEn : lang === "es" ? site.descriptionEs : site.descriptionVi;
  return { title: `${site.name} — ${title}`, description };
}

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const l = lang as Lang;
  // The three reads are independent — run them concurrently instead of
  // three sequential D1 round trips (settings is shared with the layout
  // and metadata through the React cache above).
  const [{ site }, articles, products] = await Promise.all([
    getSiteSettings(),
    list("articles", l),
    list("products", l),
  ]);
  const s = site.sections || {};

  const groupCards = serviceGroups.map((g: any, i: number) => {
    const cats = services.filter((c: any) => g.categoryIds.includes(c.id));
    return (
      <article className={`card stagger${i % 3}`} id={`services-${g.id}`} key={g.id}>
        <div className="num">{String(i + 1).padStart(2, "0")}</div>
        <h3>{pick(g.title, l)}</h3>
        <p>{pick(g.body, l)}</p>
        <ul>
          {cats.flatMap((c: any) => c.items[l] || c.items.en).map((x: string) => <li key={x}>{x}</li>)}
        </ul>
        {cats.flatMap((c: any) => c.priceLines[l] || c.priceLines.en || []).map((x: string) => (
          <p className="small" key={x}><strong>{x}</strong></p>
        ))}
      </article>
    );
  });

  const detailCards = services.map((c: any, i: number) => (
    <article className={`card stagger${i % 3}`} key={c.id}>
      <h3>{pick(c.title, l)}</h3>
      <p>{pick(c.body, l)}</p>
      {(c.faqs || []).map((f: any, j: number) => (
        <details key={j}>
          <summary>{pick(f.q, l)}</summary>
          <p>{pick(f.a, l)}</p>
        </details>
      ))}
    </article>
  ));

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="kicker">{t(l, "heroKicker")}</div>
          <h1 className="display">{t(l, "heroLine1")}<br />{t(l, "heroLine2")}</h1>
          <p className="sub">{t(l, "heroSub")}</p>
          <p className="small">{t(l, "heroLine")}</p>
          <p>
            <a className="btn" href={`/${l}#contact`}>{t(l, "ctaStart")}</a>
            <a className="btn ghost" href={`/${l}#services`}>{t(l, "ctaServices")}</a>
          </p>
          <Image className="heroimg" src={heroImage} alt={site.name} width={1200} height={630} priority />
          <p className="imgnote">{placeholderCaption[l]}</p>
        </div>
      </section>

      {s.services ? (
        <section id="services" className="rule-dash">
          <div className="wrap">
            <h2 className="display">{t(l, "ourService")}</h2>
            <div className="grid3">{groupCards}</div>
            <div className="grid3">{detailCards}</div>
          </div>
        </section>
      ) : null}

      {s.advantages ? (
        <section id="advantages" className="rule-dot">
          <div className="wrap">
            <h2 className="display">{t(l, "advantagesTitle")}</h2>
            <div className="grid3">
              {advantages.map((a: any, i: number) => (
                <article className={`card stagger${i % 3}`} key={i}>
                  <h3>{pick(a.title, l)}</h3>
                  <p>{pick(a.body, l)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {s.work ? (
        <section id="work" className="black rule-thick">
          <div className="wrap">
            <h2 className="display">{t(l, "portfolio")}</h2>
            <p className="small">{t(l, "casesPending")}</p>
            <div className="grid3">
              {portfolio.map((p: any, i: number) => (
                <article className="card" key={i}>
                  <div className="num">{String(i + 1).padStart(2, "0")}</div>
                  <h3>{pick(p.title, l)}</h3>
                  <p className="small">{pick(p.cat, l)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {s.pricing || s.processSection ? (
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
            {s.processSection ? (
              <>
                <h2 className="display" style={{ marginTop: 32 }}>{t(l, "processTitle")}</h2>
                <div className="grid3">
                  {processSteps.map((st: any, i: number) => (
                    <article className={`card stagger${i % 3}`} key={i}>
                      <h3>{pick(st.title, l)}</h3>
                      <p>{pick(st.body, l)}</p>
                    </article>
                  ))}
                </div>
                <h2 className="display" style={{ marginTop: 32 }}>{t(l, "faq")}</h2>
                {faqs.map((f: any, i: number) => (
                  <details key={i}>
                    <summary>{pick(f.q, l)}</summary>
                    <p>{pick(f.a, l)}</p>
                  </details>
                ))}
              </>
            ) : null}
          </div>
        </section>
      ) : null}

      {s.articles ? (
        <section className="rule-dot">
          <div className="wrap">
            <h2 className="display">{t(l, "showcase")}</h2>
            <div className="grid3">
              {articles.slice(0, 3).map((a) => (
                <article className="card" key={a.slug}>
                  {a.cover_image ? <Image className="coverimg" src={a.cover_image} alt={a.cover_alt || a.title} width={800} height={450} /> : null}
                  <p className="small">{t(l, "articles")}</p>
                  <h3>{a.title}</h3>
                  <p className="small">{a.excerpt}</p>
                  <p><a href={`/${l}/articles/${a.slug}`}>{t(l, "readMore")}</a></p>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {s.products ? (
        <section className="rule-dash">
          <div className="wrap">
            <h2 className="display">{t(l, "design")}</h2>
            <div className="grid3">
              {products.map((p) => (
                <article className="card" key={p.slug}>
                  {p.cover_image ? <Image className="coverimg" src={p.cover_image} alt={p.cover_alt || p.title} width={800} height={450} /> : null}
                  <h3>{p.title}</h3>
                  <p className="small">{p.excerpt}</p>
                  <p><strong>{p.price_label || ""}</strong> · {t(l, "showcaseOnly")}</p>
                  <p><a href={`/${l}/products/${p.slug}`}>{t(l, "readMore")}</a></p>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {s.contactForm ? (
        <section id="contact-form" className="black">
          <div className="wrap">
            <h2 className="display">{t(l, "contactForm")}</h2>
            <ContactForm lang={l} services={services} />
          </div>
        </section>
      ) : null}
      <AdsConversion analytics={site.analytics || {}} />
    </>
  );
}
