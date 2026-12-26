import Link from "next/link";

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/admin/articles", label: "文章" },
  { href: "/admin/products", label: "產品" },
  { href: "/admin/pages", label: "頁面" },
  { href: "/admin/menu", label: "選單" },
  { href: "/admin/inquiries", label: "詢問單" },
  { href: "/admin/database", label: "資料庫" },
  { href: "/admin/settings", label: "設定" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header>
        <div className="wrap">
          <Link className="logo" href="/admin">
            BC Studio ADMIN
          </Link>
          <nav>
            {NAV.map((n) => (
              <Link key={n.href} href={n.href}>
                {n.label}
              </Link>
            ))}
            <Link href="/zh">前台 ↗</Link>
          </nav>
        </div>
      </header>
      <main>
        <section>
          <div className="wrap">{children}</div>
        </section>
      </main>
    </>
  );
}
