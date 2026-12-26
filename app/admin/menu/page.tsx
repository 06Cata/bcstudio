import { requireAdmin, saveMenu, deleteMenuItem } from "@/lib/admin-actions";
import { getSiteSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

const TARGET_TYPES = ["services", "section", "page", "articles", "products", "external"] as const;

export default async function AdminMenuPage() {
  await requireAdmin();
  const { nav } = await getSiteSettings();
  const rows: { it: any; depth: number }[] = [];
  const walk = (items: any[], depth: number) => {
    for (const it of items || []) {
      rows.push({ it, depth });
      if (it.children?.length) walk(it.children, depth + 1);
    }
  };
  walk(nav, 0);
  const topLevel = rows.filter((r) => r.depth === 0);

  return (
    <div>
      <h1 className="display">右上選單 MENU</h1>
      <p className="small">
        改名稱、排序、顯示／隱藏。子頁面縮排顯示。targetType：services（首頁服務群組）、section（首頁區塊）、page（獨立頁面
        slug）、articles、products、external（完整網址）。
      </p>
      <form action={saveMenu}>
        <table>
          <thead>
            <tr>
              <th>名稱（中／英／西／越）</th>
              <th>類型</th>
              <th>目標</th>
              <th>排序</th>
              <th>顯示</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ it, depth }, i) => (
              <tr key={it.id}>
                <td style={{ paddingLeft: 8 + depth * 24 }}>
                  <input type="hidden" name={`id_${i}`} value={it.id} />
                  {(["zh", "en", "es", "vi"] as const).map((l) => (
                    <input
                      key={l}
                      name={`label_${i}_${l}`}
                      defaultValue={it.label?.[l] || ""}
                      placeholder={l}
                      style={{ width: "23%" }}
                    />
                  ))}
                </td>
                <td>
                  <select name={`targetType_${i}`} defaultValue={it.targetType || "section"}>
                    {TARGET_TYPES.map((x) => (
                      <option key={x} value={x}>
                        {x}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <input name={`target_${i}`} defaultValue={it.target || ""} />
                </td>
                <td>
                  <input name={`sort_${i}`} type="number" defaultValue={it.sort ?? 0} style={{ width: 60 }} />
                </td>
                <td>
                  <input type="checkbox" name={`visible_${i}`} value="1" style={{ width: "auto" }} defaultChecked={it.visible !== false} />
                </td>
                <td>
                  <button
                    type="submit"
                    formAction={async () => {
                      "use server";
                      await deleteMenuItem(it.id);
                    }}
                  >
                    刪除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <input type="hidden" name="count" value={rows.length} />
        <h2>新增選單項目</h2>
        <label>
          名稱（中文）
          <input name="new_label_zh" />
        </label>
        <label>
          名稱（英文）
          <input name="new_label_en" />
        </label>
        <label>
          類型
          <select name="new_targetType">
            {TARGET_TYPES.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </label>
        <label>
          目標
          <input name="new_target" placeholder="群組 id / 區塊 id / 頁面 slug / 網址" />
        </label>
        <label>
          上層（子頁面用）
          <select name="new_parent">
            <option value="">（主選單）</option>
            {topLevel.map((r) => (
              <option key={r.it.id} value={r.it.id}>
                {r.it.label?.zh || r.it.id}
              </option>
            ))}
          </select>
        </label>
        <button type="submit">儲存選單</button>
      </form>
    </div>
  );
}
