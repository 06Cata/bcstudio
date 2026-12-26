import Link from "next/link";
import { listAll, LANGS, type Kind, type Item } from "@/lib/db";
import DeleteForm from "@/components/DeleteForm";

const LABELS: Record<Kind, { zh: string; en: string }> = {
  articles: { zh: "文章", en: "ARTICLES" },
  products: { zh: "產品", en: "PRODUCTS" },
  pages: { zh: "頁面", en: "PAGES" },
};

export default async function AdminList({ kind }: { kind: Kind }) {
  const items = await listAll(kind);
  const bySlug = new Map<string, Item[]>();
  for (const it of items) {
    const arr = bySlug.get(it.slug) || [];
    arr.push(it);
    bySlug.set(it.slug, arr);
  }
  const slugs = [...bySlug.keys()].sort();
  const label = LABELS[kind];
  return (
    <div>
      <h1 className="display">
        {label.zh} {label.en}
      </h1>
      <p>
        <Link className="btn" href={`/admin/${kind}/new`}>
          ＋ 新增
        </Link>{" "}
        <form method="post" action="/api/admin/logout" style={{ display: "inline" }}>
          <button type="submit">登出</button>
        </form>
      </p>
      <table>
        <thead>
          <tr>
            <th>標題</th>
            <th>語系</th>
            <th>Slug</th>
            {kind === "pages" ? (
              <>
                <th>上層</th>
                <th>排序</th>
              </>
            ) : null}
            <th>狀態</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {slugs.length === 0 ? (
            <tr>
              <td colSpan={6}>尚無內容。</td>
            </tr>
          ) : null}
          {slugs.map((slug) => {
            const rows = bySlug.get(slug)!;
            const byLang = new Map(rows.map((r) => [r.lang, r]));
            const zh = byLang.get("zh") || rows[0];
            const first = rows[0];
            return (
              <tr key={slug}>
                <td>{zh.title || first.title}</td>
                <td>
                  {LANGS.map((l) => {
                    const r = byLang.get(l);
                    return (
                      <span key={l} style={{ marginRight: 6 }} title={r ? r.title : "缺"}>
                        {l === "zh" ? "中" : l.toUpperCase()} {r ? "✓" : "缺"}
                      </span>
                    );
                  })}
                </td>
                <td>{slug}</td>
                {kind === "pages" ? (
                  <>
                    <td>{zh.parent_slug || "—"}</td>
                    <td>{zh.sort_order ?? 0}</td>
                  </>
                ) : null}
                <td>{zh.status}</td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <Link href={`/admin/${kind}/${zh.id}/edit`}>編輯</Link> {" · "}
                  <DeleteForm kind={kind} slug={slug} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
