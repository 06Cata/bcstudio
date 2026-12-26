import { requireAdmin } from "@/lib/admin-actions";
import { listAll, listInquiries, getAllSettings, LANGS, type Item, type Inquiry } from "@/lib/db";

export const dynamic = "force-dynamic";

const LIMIT = 100;

function trunc(s: string, n: number): string {
  return s.length > n ? `${s.slice(0, n)}…` : s;
}

function Table({
  title,
  en,
  total,
  shown,
  head,
  body,
}: {
  title: string;
  en: string;
  total: number;
  shown: number;
  head: React.ReactNode;
  body: React.ReactNode;
}) {
  return (
    <section style={{ marginTop: 32 }}>
      <h2>
        {title} {en}（共 {total} 筆{shown < total ? `，僅顯示前 ${shown} 筆` : ""}）
      </h2>
      <table>
        <thead>
          <tr>{head}</tr>
        </thead>
        <tbody>
          {shown === 0 ? (
            <tr>
              <td colSpan={6}>尚無資料。</td>
            </tr>
          ) : (
            body
          )}
        </tbody>
      </table>
    </section>
  );
}

export default async function AdminDatabasePage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string; q?: string }>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const lang = typeof sp.lang === "string" && (LANGS as readonly string[]).includes(sp.lang) ? sp.lang : "all";
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const needle = q.toLowerCase();

  const [articles, products, pages, inquiries, settings] = await Promise.all([
    listAll("articles"),
    listAll("products"),
    listAll("pages"),
    listInquiries(),
    getAllSettings(),
  ]);

  const match = (it: Item): boolean => {
    if (lang !== "all" && it.lang !== lang) return false;
    if (!needle) return true;
    return (it.slug || "").toLowerCase().includes(needle) || (it.title || "").toLowerCase().includes(needle);
  };

  const articlesF = articles.filter(match).slice(0, LIMIT);
  const productsF = products.filter(match).slice(0, LIMIT);
  const pagesF = pages.filter(match).slice(0, LIMIT);
  const inquiriesF = inquiries.slice(0, LIMIT);
  const settingEntries = Object.entries(settings).sort(([a], [b]) => (a < b ? -1 : 1));

  return (
    <div>
      <h1 className="display">資料庫 DATABASE</h1>
      <p className="small">
        唯讀檢視：直接讀取資料庫各表的內容，確認客戶／後台經 CRUD 寫入的文章與資料是否確實存入。
        這裡不能編輯或刪除；要修改內容請到文章／產品／頁面管理。每表最多顯示 {LIMIT} 筆。
      </p>

      <form method="get" action="/admin/database" style={{ margin: "16px 0" }}>
        <label>
          語系{" "}
          <select name="lang" defaultValue={lang}>
            <option value="all">全部</option>
            <option value="zh">中文</option>
            <option value="en">EN</option>
            <option value="es">ES</option>
            <option value="vi">VI</option>
          </select>
        </label>{" "}
        <label>
          搜尋 slug／標題{" "}
          <input type="text" name="q" defaultValue={q} placeholder="例如 from-digital-to-ai" />
        </label>{" "}
        <button type="submit">篩選</button>{" "}
        <a className="btn ghost" href="/admin/database">
          清除
        </a>
      </form>

      <p className="small">
        文章 {articles.length} 筆 · 產品 {products.length} 筆 · 頁面 {pages.length} 筆 · 設定{" "}
        {settingEntries.length} 筆 · 詢問單 {inquiries.length} 筆
      </p>

      <Table
        title="文章"
        en="ARTICLES"
        total={articles.filter(match).length}
        shown={articlesF.length}
        head={
          <>
            <th>ID</th>
            <th>Slug</th>
            <th>語系</th>
            <th>標題</th>
            <th>狀態</th>
            <th>更新時間</th>
          </>
        }
        body={
          <>
            {articlesF.map((it) => (
              <tr key={it.id}>
                <td>{it.id}</td>
                <td>{it.slug}</td>
                <td>{it.lang}</td>
                <td>{it.title}</td>
                <td>{it.status}</td>
                <td className="small">{it.updated_at || ""}</td>
              </tr>
            ))}
          </>
        }
      />

      <Table
        title="產品"
        en="PRODUCTS"
        total={products.filter(match).length}
        shown={productsF.length}
        head={
          <>
            <th>ID</th>
            <th>Slug</th>
            <th>語系</th>
            <th>標題</th>
            <th>狀態</th>
            <th>更新時間</th>
          </>
        }
        body={
          <>
            {productsF.map((it) => (
              <tr key={it.id}>
                <td>{it.id}</td>
                <td>{it.slug}</td>
                <td>{it.lang}</td>
                <td>{it.title}</td>
                <td>{it.status}</td>
                <td className="small">{it.updated_at || ""}</td>
              </tr>
            ))}
          </>
        }
      />

      <Table
        title="頁面"
        en="PAGES"
        total={pages.filter(match).length}
        shown={pagesF.length}
        head={
          <>
            <th>ID</th>
            <th>Slug</th>
            <th>語系</th>
            <th>標題</th>
            <th>狀態</th>
            <th>更新時間</th>
          </>
        }
        body={
          <>
            {pagesF.map((it) => (
              <tr key={it.id}>
                <td>{it.id}</td>
                <td>{it.slug}</td>
                <td>{it.lang}</td>
                <td>{it.title}</td>
                <td>{it.status}</td>
                <td className="small">{it.updated_at || ""}</td>
              </tr>
            ))}
          </>
        }
      />

      <Table
        title="設定"
        en="SETTINGS"
        total={settingEntries.length}
        shown={settingEntries.length}
        head={
          <>
            <th>Key</th>
            <th>值（預覽）</th>
          </>
        }
        body={
          <>
            {settingEntries.slice(0, LIMIT).map(([k, v]) => (
              <tr key={k}>
                <td>{k}</td>
                <td className="small">{trunc(typeof v === "string" ? v : JSON.stringify(v), 120)}</td>
              </tr>
            ))}
          </>
        }
      />

      <Table
        title="詢問單"
        en="INQUIRIES"
        total={inquiries.length}
        shown={inquiriesF.length}
        head={
          <>
            <th>ID</th>
            <th>姓名</th>
            <th>Email</th>
            <th>服務</th>
            <th>狀態</th>
            <th>建立時間</th>
          </>
        }
        body={
          <>
            {inquiriesF.map((it: Inquiry) => (
              <tr key={it.id}>
                <td>{it.id}</td>
                <td>{it.name}</td>
                <td className="small">{it.email}</td>
                <td className="small">{trunc(it.services || "", 60)}</td>
                <td>{it.status}</td>
                <td className="small">{it.created_at || ""}</td>
              </tr>
            ))}
          </>
        }
      />
    </div>
  );
}
