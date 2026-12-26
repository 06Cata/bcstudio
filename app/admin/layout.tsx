import Link from "next/link";
import { isOwner } from "@/lib/auth";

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

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const owner = await isOwner();
  const nav = owner ? [...NAV, { href: "/admin/users", label: "使用者" }] : NAV;
  return (
    <>
      <header>
        <div className="wrap">
          <Link className="logo" href="/admin">
            BC Studio ADMIN
          </Link>
          <nav>
            {nav.map((n) => (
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
