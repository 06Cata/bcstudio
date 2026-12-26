"use client";

import { useState } from "react";
import Link from "next/link";
import { analyzeSeo } from "@/lib/seo";
import { saveItem } from "@/lib/admin-actions";
import type { Kind, Item } from "@/lib/db";

// Same order as lib/db.ts LANGS; defined locally so the client bundle
// never imports the server-only data layer.
const LANGS = ["zh", "en", "es", "vi"] as const;

const LANG_LABELS: Record<string, string> = {
  zh: "中文",
  en: "English",
  es: "Español",
  vi: "Tiếng Việt",
};

const TEXT_FIELDS = [
  "title", "excerpt", "content", "meta_title", "meta_description",
  "keywords_short", "keywords_long", "og_title", "og_description",
  "og_image", "canonical_url", "cover_image", "cover_alt",
] as const;

const FIELD_LABELS: Record<string, string> = {
  title: "標題",
  excerpt: "摘要",
  content: "內文（Markdown）",
  meta_title: "Meta 標題",
  meta_description: "Meta 描述",
  keywords_short: "短尾關鍵字（逗號分隔）",
  keywords_long: "長尾關鍵字（逗號分隔）",
  og_title: "OG 標題",
  og_description: "OG 描述",
  og_image: "OG 圖片網址",
  canonical_url: "Canonical 網址",
  cover_image: "封面圖片網址",
  cover_alt: "封面圖片 alt",
};

const TEXTAREAS = new Set(["excerpt", "content", "meta_description", "keywords_long", "og_description"]);
const TEXTAREA_ROWS: Record<string, number> = { excerpt: 3, content: 12, meta_description: 3, keywords_long: 3, og_description: 3 };

type RowState = Record<string, any>;

function emptyRow(): RowState {
  const r: any = { status: "published", noindex: false, id: "" };
  for (const f of TEXT_FIELDS) r[f] = "";
  r.price_label = "";
  r.contact_label = "";
  return r;
}

function rowFromItem(it: Item | null | undefined): RowState {
  const r = emptyRow();
  if (!it) return r;
  for (const f of TEXT_FIELDS) r[f] = String((it as any)[f] ?? "");
  r.price_label = String(it.price_label ?? "");
  r.contact_label = String(it.contact_label ?? "");
  r.status = it.status || "published";
  r.noindex = !!it.noindex;
  r.id = it.id ? String(it.id) : "";
  return r;
}

export default function EditorForm({
  kind,
  slug: initialSlug,
  rows,
  pageOptions,
}: {
  kind: Kind;
  slug: string;
  rows: Record<string, Item | null>;
  pageOptions: { slug: string; title: string }[];
}) {
  const KIND_LABEL = kind === "articles" ? "文章" : kind === "products" ? "產品" : "頁面";
  const isNew = !initialSlug;
  const [slug, setSlug] = useState(initialSlug);
  const [parentSlug, setParentSlug] = useState(
    (rows.zh?.parent_slug || rows.en?.parent_slug || rows.es?.parent_slug || rows.vi?.parent_slug || "") as string,
  );
  const [sortOrder, setSortOrder] = useState(
    String(rows.zh?.sort_order ?? rows.en?.sort_order ?? rows.es?.sort_order ?? rows.vi?.sort_order ?? 0),
  );
  const [fields, setFields] = useState<Record<string, RowState>>(() => {
    const out: Record<string, RowState> = {};
    for (const l of LANGS) out[l] = rowFromItem(rows[l]);
    return out;
  });
  const [seoOpen, setSeoOpen] = useState(false);
  const [seoLang, setSeoLang] = useState<string>("zh");
  const [translateMsg, setTranslateMsg] = useState<Record<string, string>>({});
  const [translating, setTranslating] = useState<Record<string, boolean>>({});

  const setField = (lang: string, key: string, value: string | boolean) =>
    setFields((prev) => ({ ...prev, [lang]: { ...prev[lang], [key]: value } }));

  // Main language panel = zh if it has anything, else the first filled panel.
  const sourceLang = (): string => {
    if (fields.zh.title.trim() || fields.zh.content.trim()) return "zh";
    for (const l of LANGS) if (fields[l].title.trim() || fields[l].content.trim()) return l;
    return "zh";
  };

  const translateTo = async (to: string) => {
    const from = sourceLang();
    if (from === to) return;
    const target = fields[to];
    if ((target.title.trim() || target.content.trim()) && !confirm(`「${LANG_LABELS[to]}」已有內容，要用翻譯結果覆蓋嗎？`)) return;
    setTranslating((p) => ({ ...p, [to]: true }));
    setTranslateMsg((p) => ({ ...p, [to]: "" }));
    try {
      const src = fields[from];
      const res = await fetch("/api/admin/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: src.title, excerpt: src.excerpt, content: src.content, from, to }),
      });
      const data: any = await res.json().catch(() => ({}));
      if (!res.ok) {
        setTranslateMsg((p) => ({ ...p, [to]: data.error || `翻譯失敗（HTTP ${res.status}）。` }));
        return;
      }
      setFields((prev) => ({
        ...prev,
        [to]: { ...prev[to], title: data.title ?? prev[to].title, excerpt: data.excerpt ?? prev[to].excerpt, content: data.content ?? prev[to].content },
      }));
      setTranslateMsg((p) => ({ ...p, [to]: "翻譯完成。" }));
    } catch (e) {
      setTranslateMsg((p) => ({ ...p, [to]: `翻譯失敗：${String(e)}` }));
    } finally {
      setTranslating((p) => ({ ...p, [to]: false }));
    }
  };

  const seo = analyzeSeo({
    title: fields[seoLang].title,
    metaTitle: fields[seoLang].meta_title,
    metaDescription: fields[seoLang].meta_description,
    content: fields[seoLang].content,
    keywordsShort: fields[seoLang].keywords_short,
    keywordsLong: fields[seoLang].keywords_long,
    coverAlt: fields[seoLang].cover_alt,
    slug,
  });

  const applySuggestedMeta = () => {
    setField(seoLang, "meta_description", seo.suggestedMetaDescription);
  };

  return (
    <div>
      <h1 className="display">
        {isNew ? "新增" : "編輯"}
        {KIND_LABEL}
      </h1>
      <p>
        <button type="button" onClick={() => { setSeoLang(sourceLang()); setSeoOpen(true); }}>
          ✦ AI 優化建議（開啟側邊面板）
        </button>{" "}
        <Link href={`/admin/${kind}`}>← 回列表</Link>
      </p>
      <form action={(fd: FormData) => saveItem(kind, fd)}>
        <label>
          Slug（網址，四語共用）
          <input name="slug" value={slug} onChange={(e) => setSlug(e.target.value)} />
        </label>
        {kind === "pages" ? (
          <>
            <label>
              上層頁面（子頁面用；留空為主頁面）
              <select name="parent_slug" value={parentSlug} onChange={(e) => setParentSlug(e.target.value)}>
                <option value="">（無上層）</option>
                {pageOptions
                  .filter((p) => p.slug !== slug)
                  .map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.title} ({p.slug})
                    </option>
                  ))}
              </select>
            </label>
            <label>
              排序
              <input name="sort_order" type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
            </label>
          </>
        ) : null}

        {LANGS.map((lang) => {
          const f = fields[lang];
          return (
            <fieldset key={lang}>
              <legend>
                {LANG_LABELS[lang]}（{lang}）
              </legend>
              <input type="hidden" name={`${lang}__id`} value={f.id} />
              <p>
                <button
                  type="button"
                  disabled={!!translating[lang] || lang === sourceLang()}
                  onClick={() => translateTo(lang)}
                >
                  {translating[lang] ? "翻譯中…" : `AI 翻譯（從${LANG_LABELS[sourceLang()]}翻譯）`}
                </button>{" "}
                <button
                  type="button"
                  onClick={() => { setSeoLang(lang); setSeoOpen(true); }}
                >
                  ✦ SEO 分析
                </button>
                {translateMsg[lang] ? <span className="small" style={{ marginLeft: 8 }}>{translateMsg[lang]}</span> : null}
              </p>
              {TEXT_FIELDS.map((key) => {
                const name = `${lang}__${key}`;
                const value = f[key] as string;
                if (TEXTAREAS.has(key)) {
                  return (
                    <label key={key}>
                      {FIELD_LABELS[key]}
                      <textarea name={name} rows={TEXTAREA_ROWS[key] || 3} value={value} onChange={(e) => setField(lang, key, e.target.value)} />
                    </label>
                  );
                }
                return (
                  <label key={key}>
                    {FIELD_LABELS[key]}
                    <input name={name} value={value} onChange={(e) => setField(lang, key, e.target.value)} />
                  </label>
                );
              })}
              {kind === "products" ? (
                <>
                  <label>
                    價格標示
                    <input name={`${lang}__price_label`} value={f.price_label} onChange={(e) => setField(lang, "price_label", e.target.value)} />
                  </label>
                  <label>
                    聯絡按鈕文字
                    <input name={`${lang}__contact_label`} value={f.contact_label} onChange={(e) => setField(lang, "contact_label", e.target.value)} />
                  </label>
                </>
              ) : null}
              <label>
                狀態
                <select name={`${lang}__status`} value={f.status} onChange={(e) => setField(lang, "status", e.target.value)}>
                  <option value="published">已發布</option>
                  <option value="draft">草稿</option>
                </select>
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  name={`${lang}__noindex`}
                  value="1"
                  style={{ width: "auto" }}
                  checked={f.noindex}
                  onChange={(e) => setField(lang, "noindex", e.target.checked)}
                />{" "}
                noindex（不要被搜尋引擎收錄）
              </label>
            </fieldset>
          );
        })}
        <button type="submit">儲存</button>
      </form>

      <aside className="seo-panel" hidden={!seoOpen}>
        <h2>✦ AI 優化建議</h2>
        <p className="small">規則式分析，不需任何 API key、不連外部服務。</p>
        <p>
          <label>
            分析語系
            <select value={seoLang} onChange={(e) => setSeoLang(e.target.value)}>
              {LANGS.map((l) => (
                <option key={l} value={l}>
                  {LANG_LABELS[l]}（{l}）
                </option>
              ))}
            </select>
          </label>
        </p>
        <div className="score">
          {seo.score}
          <span style={{ fontSize: 20 }}>/100</span>
        </div>
        <p>{seo.summary}</p>
        {seo.checks.map((c: any) => (
          <p key={c.id} className={c.pass ? "pass" : "fail"}>
            {c.pass ? "✓ " : "✗ "}
            {c.label} — {c.detail}
            {c.suggestion ? (
              <>
                <br />
                <small>{c.suggestion}</small>
              </>
            ) : null}
          </p>
        ))}
        <p>
          <button type="button" onClick={applySuggestedMeta}>
            一鍵套用建議的 Meta 描述
          </button>
        </p>
        <p className="small">建議 Meta 描述：{seo.suggestedMetaDescription}</p>
        <p>
          <button type="button" onClick={() => setSeoOpen(false)}>
            關閉
          </button>
        </p>
      </aside>
    </div>
  );
}
