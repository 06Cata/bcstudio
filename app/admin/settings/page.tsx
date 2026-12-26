import Link from "next/link";
import { requireAdmin, saveSettings, applyPreset, importSettings } from "@/lib/admin-actions";
import { getSiteSettings } from "@/lib/db";
import { themeSets, presets } from "@/lib/data/content";

export const dynamic = "force-dynamic";

const SECTION_LABELS: [string, string][] = [
  ["services", "服務"],
  ["advantages", "優勢"],
  ["work", "作品"],
  ["pricing", "價格"],
  ["processSection", "流程與 FAQ"],
  ["articles", "文章"],
  ["products", "產品"],
  ["contactForm", "聯絡表單"],
];

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams?: Promise<{ import?: string }>;
}) {
  await requireAdmin();
  const sp = (await searchParams) || {};
  const { site } = await getSiteSettings();
  const a = site.analytics || {};
  const sec = site.sections || {};
  const colours = site.colours || {};
  const tracking = [
    ["GA4", a.ga4Id],
    ["GTM", a.gtmId],
    ["Google Ads", a.googleAdsId],
    ["Ads 轉換標籤", a.googleAdsConversionLabel],
    ["Search Console 驗證", a.searchConsoleVerification],
  ] as const;

  return (
    <div>
      <h1 className="display">網站設定 SETTINGS</h1>
      {sp.import === "bad" ? (
        <p style={{ color: "#C8371F", fontWeight: 800 }}>匯入失敗：不是有效的設定 JSON。</p>
      ) : null}

      <h2>快速客製</h2>
      <p className="small">一鍵套用配色與主推服務（只改配色與主推，不會動到服務內容與價格）。</p>
      <p>
        {presets.map((p: any) => (
          <span key={p.id} style={{ marginRight: 8 }}>
            <form
              action={async () => {
                "use server";
                await applyPreset(p.id);
              }}
              style={{ display: "inline" }}
            >
              <button type="submit">{p.name?.zh || p.id}</button>
            </form>
          </span>
        ))}
      </p>
      <p>
        <Link className="btn" href="/api/admin/settings/export">
          匯出設定 JSON
        </Link>
      </p>
      <form action={importSettings} encType="multipart/form-data">
        <label>
          匯入設定 JSON（檔案或貼上 JSON 皆可）
          <input type="file" name="settings_file" accept=".json,application/json" />
        </label>
        <label>
          或直接貼上設定 JSON
          <textarea name="settings_json" rows={3} placeholder='{"site": {...}, "nav": [...]}' />
        </label>
        <button type="submit">匯入</button>
      </form>

      <h2>追蹤狀態</h2>
      <p className="small">
        {tracking.map(([label, v]) => `${label}：${v ? "已填" : "未填"}`).join(" · ")}
      </p>

      <form action={saveSettings}>
        <h2>品牌與聯絡</h2>
        <label>
          品牌名稱
          <input name="name" defaultValue={site.name || ""} />
        </label>
        <label>
          簡稱
          <input name="shortName" defaultValue={site.shortName || ""} />
        </label>
        <label>
          聯絡 Email
          <input name="contactEmail" defaultValue={site.contactEmail || ""} />
        </label>
        <label>
          LINE
          <input name="contactLine" defaultValue={site.contactLine || ""} />
        </label>
        <label>
          電話
          <input name="contactPhone" defaultValue={site.contactPhone || ""} />
        </label>
        <label>
          Instagram
          <input name="instagram" defaultValue={site.social?.instagram || ""} />
        </label>
        <label>
          Threads
          <input name="threads" defaultValue={site.social?.threads || ""} />
        </label>
        <label>
          YouTube
          <input name="youtube" defaultValue={site.social?.youtube || ""} />
        </label>

        <h2>主標語（四語）</h2>
        <label>
          中文標語
          <textarea name="taglineZh" rows={2} defaultValue={site.taglineZh || ""} />
        </label>
        <label>
          英文標語
          <textarea name="taglineEn" rows={2} defaultValue={site.taglineEn || ""} />
        </label>
        <label>
          西文標語
          <textarea name="taglineEs" rows={2} defaultValue={site.taglineEs || ""} />
        </label>
        <label>
          越文標語
          <textarea name="taglineVi" rows={2} defaultValue={site.taglineVi || ""} />
        </label>

        <h2>主題配色</h2>
        <label>
          主題
          <select name="themePreset" defaultValue={site.themePreset || "biga"}>
            {themeSets.map((ts: any) => (
              <option key={ts.id} value={ts.id}>
                {ts.name?.zh || ts.id} — {ts.colours.cream} / {ts.colours.accent}
              </option>
            ))}
          </select>
        </label>
        <label>
          底色 cream
          <input name="cream" defaultValue={colours.cream || ""} />
        </label>
        <label>
          墨色 ink
          <input name="ink" defaultValue={colours.ink || ""} />
        </label>
        <label>
          紙色 paper
          <input name="paper" defaultValue={colours.paper || ""} />
        </label>
        <label>
          強調色 accent
          <input name="accent" defaultValue={colours.accent || ""} />
        </label>
        <label>
          淡色 muted
          <input name="muted" defaultValue={colours.muted || ""} />
        </label>

        <h2>首頁區塊開關</h2>
        {SECTION_LABELS.map(([k, label]) => (
          <label className="check" key={k}>
            <input type="checkbox" name={`section_${k}`} value="1" style={{ width: "auto" }} defaultChecked={sec[k] !== false} /> {label}
          </label>
        ))}

        <h2>Google 追蹤</h2>
        <p className="small">只填 ID 就好，沒填的就不會載入。不要貼金鑰，也不用 API key。</p>
        <label>
          GA4 測量 ID（G-XXXX）
          <input name="ga4Id" defaultValue={a.ga4Id || ""} placeholder="G-" />
        </label>
        <label>
          GTM 容器 ID（GTM-XXXX）
          <input name="gtmId" defaultValue={a.gtmId || ""} placeholder="GTM-" />
        </label>
        <label>
          Google Ads ID（AW-XXXX）
          <input name="googleAdsId" defaultValue={a.googleAdsId || ""} placeholder="AW-" />
        </label>
        <label>
          Google Ads 轉換標籤
          <input name="googleAdsConversionLabel" defaultValue={a.googleAdsConversionLabel || ""} />
        </label>
        <label>
          Search Console 驗證碼
          <input name="searchConsoleVerification" defaultValue={a.searchConsoleVerification || ""} />
        </label>
        <button type="submit">儲存設定</button>
      </form>
    </div>
  );
}
