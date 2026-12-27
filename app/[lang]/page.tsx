import { Fragment } from "react";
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
  // The two reads are independent — run them concurrently instead of
  // sequential D1 round trips (settings is shared with the layout
  // and metadata through the React cache above).
  const [{ site }, articles] = await Promise.all([
    getSiteSettings(),
    list("articles", l),
  ]);
  const s = site.sections || {};

  // Services + works merged into one section: each of the 4 groups shows
  // its 1-2 medium sub-categories plus its related portfolio items
  // (portfolio titles only — no invented case studies; real cases are
  // still 待補, noted once under the grid). Full detail (items, prices,
  // FAQs) lives on the services page.
  const groupCards = serviceGroups.map((g: any, i: number) => {
    const works = portfolio.filter((p: any) => g.categoryIds.includes(p.categoryId));
    return (
      <article className={`card stagger${i % 3}`} id={`services-${g.id}`} key={g.id}>
        <div className="num">{String(i + 1).padStart(2, "0")}</div>
        <h3>{pick(g.title, l)}</h3>
        <p>{pick(g.body, l)}</p>
        <ul>
          {(pick(g.subs, l) as unknown as string[]).map((x: string) => <li key={x}>{x}</li>)}
        </ul>
        {works.length > 0 && (
          <>
            <p className="small" style={{ marginTop: 14, fontWeight: 800 }}>{t(l, "relatedWorks")}</p>
            <ul className="small">
              {works.map((w: any) => <li key={w.categoryId}>{pick(w.title, l)}</li>)}
            </ul>
          </>
        )}
      </article>
    );
  });

  // 10-step process as a serpentine: rows of 3, each row reverses
  // direction, arrows connect the steps (→ along a row, ↓ at the turn).
  // Step numbers are plain .num figures, never inside a red label.
  const processRows: any[][] = [];
  for (let i = 0; i < processSteps.length; i += 3) processRows.push(processSteps.slice(i, i + 3));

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
            <a className="btn ghost" href={`/${l}/services`}>{t(l, "ctaServices")}</a>
          </p>
          <Image className="heroimg" src={heroImage} alt={site.name} width={1200} height={630} priority />
          <p className="imgnote">{placeholderCaption[l]}</p>
        </div>
      </section>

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

      {s.services ? (
        <section id="services" className="rule-dash">
          <div className="wrap">
            <h2 className="display">{t(l, "servicesAndWorks")}</h2>
            <div className="grid2">{groupCards}</div>
            <p className="small" style={{ marginTop: 18 }}>{t(l, "casesPending")}</p>
            <p style={{ marginTop: 6 }}>
              <a href={`/${l}/services`}>{t(l, "allServicesLink")}</a>
            </p>
          </div>
        </section>
      ) : null}

      {s.processSection ? (
        <section id="process" className="rule-dash">
          <div className="wrap">
            <h2 className="display">{t(l, "processTitle")}</h2>
            <div className="snake">
              {processRows.map((row, ri) => (
                <div key={ri}>
                  <div className={`snake-row${ri % 2 === 1 ? " rev" : ""}${row.length === 1 ? " single" : ""}`}>
                    {row.map((st: any, ci: number) => {
                      const idx = ri * 3 + ci;
                      return (
                        <Fragment key={idx}>
                          {ci > 0 && (
                            <span className="snake-arrow" aria-hidden="true">{ri % 2 === 1 ? "←" : "→"}</span>
                          )}
                          <article className="card snake-card">
                            <div className="num">{String(idx + 1).padStart(2, "0")}</div>
                            <h3>{pick(st.title, l)}</h3>
                            <p>{pick(st.body, l)}</p>
                          </article>
                        </Fragment>
                      );
                    })}
                  </div>
                  {ri < processRows.length - 1 && (
                    <div className={`snake-turn${ri % 2 === 1 ? " left" : ""}`} aria-hidden="true">↓</div>
                  )}
                </div>
              ))}
            </div>
            <h2 className="display" style={{ marginTop: 32 }}>{t(l, "faq")}</h2>
            {faqs.map((f: any, i: number) => (
              <details key={i}>
                <summary>{pick(f.q, l)}</summary>
                <p>{pick(f.a, l)}</p>
              </details>
            ))}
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
