import { notFound } from "next/navigation";
import Link from "next/link";
import { getSiteSettings } from "@/lib/db";
import { t, LANG_NAMES } from "@/lib/data/i18n";
import { isLang, navHref, contactLine, type Lang } from "@/lib/front";
import { TrackingHead, TrackingBody } from "@/lib/tracking";

// Cached (ISR, on-demand only): served from the D1 incremental cache
// until an admin edit revalidates it (see lib/admin-actions.ts).
export const dynamic = "force-static";
export const revalidate = false;

function NavItem({ lang, it }: { lang: string; it: any }) {
  const kids = (it.children || []).filter((c: any) => c.visible !== false);
  const label = it.label?.[lang] ?? it.label?.en ?? "";
  if (kids.length) {
    return (
      <span className="drop">
        <Link href={navHref(lang, it)}>{label} ▾</Link>
        <span className="dropmenu">
          {kids.map((k: any) => (
            <Link key={k.id} href={navHref(lang, k)}>{k.label?.[lang] ?? k.label?.en ?? ""}</Link>
          ))}
        </span>
      </span>
    );
  }
  return <Link href={navHref(lang, it)}>{label}</Link>;
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const l = lang as Lang;
  const { site, nav } = await getSiteSettings();
  const visibleNav = (nav || []).filter((n: any) => n.visible !== false).sort((a: any, b: any) => (a.sort || 0) - (b.sort || 0));

  return (
    <>
      <TrackingHead analytics={site.analytics || {}} />
      <TrackingBody analytics={site.analytics || {}} />
      <header>
        <div className="wrap">
          <Link className="logo" href={`/${l}`}>{site.name || "BC Studio"}</Link>
          <nav>
            {visibleNav.map((it: any) => (
              <NavItem key={it.id} lang={l} it={it} />
            ))}
          </nav>
          <span className="langswitch">
            {(["zh", "en", "es", "vi"] as const).map((x) => (
              <Link key={x} className={x === l ? "on" : ""} href={`/${x}`}>{LANG_NAMES[x]}</Link>
            ))}
          </span>
          <a className="adminbtn" href="/admin">{t(l, "admin")}</a>
        </div>
      </header>
      <main>{children}</main>
      <footer id="contact">
        <div className="wrap">
          <h2 className="display">{t(l, "touch")}</h2>
          <p>{contactLine(site, l)}</p>
          <p className="small">
            {site.name} — {l === "zh" ? site.descriptionZh : l === "en" ? site.descriptionEn : l === "es" ? site.descriptionEs : site.descriptionVi}
          </p>
          <p className="small"><a href="/admin">Admin</a> · <a href={`/${l}/pages/privacy`}>{l === "zh" ? "隱私權政策" : l === "en" ? "Privacy Policy" : l === "es" ? "Política de privacidad" : "Chính sách bảo mật"}</a> · <a href="/sitemap.xml">Sitemap</a></p>
        </div>
      </footer>
    </>
  );
}
