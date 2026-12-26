# Build Report — Studio Website (工作室官網套版)

Date: 2026-12-26. Built for goal `goal_4c0dd33ee539`.

## Stack chosen

- **Hono 4.6.5** (single app) + **@hono/node-server 1.13.7** locally, **Cloudflare Workers** in production — the same `src/app.js` runs in both.
- **Cloudflare D1** (SQLite, `migrations/0001_init.sql`) on Workers; **JSON file `data/db.json`** locally, so it runs with no D1/R2. No other runtime dependencies. Build via **esbuild 0.24.2** (`src/worker.js` → `dist/worker.js`, 82.6kb).
- Node v24.22.1 / npm 10.9.4 on this machine.

## What was built

- Front site, Biga editorial design (cream `#F2EFE9`, black sections, huge Anton display type): hero, OUR SERVICE (4 services with FAQ-style expandable Q&A, structure from chimapp.com, copy rewritten), GREAT SERVICE, WE DELIVER…, UNIQUE CONCEPT, PORTFOLIO (4 items), VISUAL SHOWCASE, PRICING (Standard $1.2K / Business $3.2K), DESIGN CONCEPT, GET IN TOUCH. Branding is config-driven (`config/site.js`, placeholder name **BIGA STUDIO**).
- Admin at `/admin`, login via env `ADMIN_USER` / `ADMIN_PASSWORD` (defaults only in `.env.example`; real password never committed). Admin can create/edit/publish/delete articles and products; cover upload saves to `public/uploads/` locally (R2 noted as the Cloudflare option in README).
- Products are showcase only: no cart, no checkout, no payment — each product page has a contact CTA (email + LINE).
- Multilingual zh + en: explicit `/zh` and `/en` routes (URL-prefixed), header switcher on every page, all seeded content bilingual.
- SEO (WordPress-plugin style) per article/product/page: slug, meta title/description, short-tail + long-tail keywords, OG title/description/image, canonical URL, noindex toggle. Auto `sitemap.xml` + `robots.txt`, JSON-LD on articles/products.
- AI optimisation suggestions: side panel in the admin editor, button-opened, **rule-based only** — score 0–100 + 10-item checklist (title length, meta length, keyword in title / first paragraph / headings, content length, image alt, slug, internal links, long-tail keywords) + one-click apply of the suggested meta description. **No external API, no API key, no external call.** Per Kuo's decision 2026-12-26, the LLM integration was removed: there is no `AI_API_KEY` field anywhere in the code, config, or docs, and no code path calls an external model.

## Seeded data

4 services, 4 portfolio items, 3 articles zh+en (`website-seo-checklist`, `from-digital-to-ai`, `how-to-brief-a-studio`), 3 products zh+en (`studio-website-template`, `brand-identity-kit`, `ai-content-starter`). All copy is placeholder/template copy.

## Verification (2026-12-26, local)

- `npm install` — ok (4 packages).
- `npm run build` — ok (`dist/worker.js` 82.6kb). (One fix needed during the build: Node-only imports were split out of the Workers bundle; one fix needed for routing — Hono's `{zh|en}` regex param broke `/zh/*`, replaced with explicit `/zh` + `/en` routes.)
- `npm run dev` (`node src/server.js`, port 8787) — serves. Checked, all 200 except where noted:
  `/` 302 → `/zh`; `/zh` 200; `/en` 200; `/zh|/en/articles` 200; `/zh|/en/products` 200; all 3 article pages zh+en 200; all 3 product pages zh+en 200; `/admin` 302; `/admin/login` 200; `/sitemap.xml` 200 (includes all seeded URLs); `/robots.txt` 200.
- Admin: unauthenticated `/admin/articles` → 302 to login; login with `admin` / `change-me-please` → 302 to dashboard, dashboard 200; editor page contains the AI suggestions panel; creating an article via admin POST then viewing it returned 200 with the new title; deleting it returned 404 afterwards (test article removed, seed intact).
- SEO panel API (authenticated): sample article scored 60/100, 6/10 checks passed, suggested meta description returned.
- No secrets in the repo: `grep AI_API_KEY` returns nothing; `.env` is gitignored and holds only the placeholder password.

Known cosmetic note: the local dev server prints `Failed to find Response internal state key` once at startup (from @hono/node-server on Node 24); it does not affect serving.

## How to run locally

```bash
cp .env.example .env   # change ADMIN_PASSWORD and SESSION_SECRET
npm install && npm run build && npm run dev
# http://localhost:8787/zh  — admin: http://localhost:8787/admin
```

Default admin login (placeholder, change before real use): `admin` / `change-me-please`

## How to deploy to Cloudflare from GitHub (exact steps in README.md)

1. Push this folder to GitHub (do not commit `.env`).
2. `npx wrangler d1 create studio-db` → paste `database_id` into `wrangler.toml`.
3. `npx wrangler d1 migrations apply studio-db --remote` (seed rows auto-insert on first request).
4. Create a Workers service from the repo (or `npx wrangler deploy`); set secrets `ADMIN_USER`, `ADMIN_PASSWORD`, `SESSION_SECRET`; set `SITE_URL` to the real domain.
5. Optional: add a custom domain in Workers → Settings → Domains.

## Still placeholder (Kuo to replace when branding it)

Studio name (BIGA STUDIO), tagline, contact email/LINE/phone (`hello@example.com`, `@example-studio`), social links, pricing, all article/product copy and images (CSS gradient placeholders, no real photos). The Biga reference image itself is not bundled — the design was recreated in CSS.

---

# v2 — Port of the tuned Space preview (2026-12-26)

Source: Space `gong-zuo-shi-guan-wang-yu-lan` (getSite config) + goal notes
in `workspace/goals/goal-2/GOAL.md` + `WORKFLOW.md`. Everything below was
decided by Kuo on 2026-12-26; nothing was re-asked.

## What changed

- **Brand**: BIGA STUDIO → **BC Studio** everywhere. Hero title unchanged
  「從數位，到 AI 轉型。」; subtitle 「設計師做視覺，工程師做系統，我們一起把想法變成能用的產品。」 (EN: "Designers shape the visuals, engineers build the systems — together we turn ideas into products that work."); copy line 「我們做創意視覺、網站與 AI 流程設計導入，也接手照顧已經在跑的系統。」. No "App" anywhere.
- **Services**: from the 「塵針吾倆SOP」 sheet — 6 categories in 4 groups
  (品牌與視覺 / 影音與內容 / 網站與系統 / AI 自動化與行銷), all 25
  sub-items, 10-step process (step numbers not shown on the front, per Kuo),
  FAQs, contact form with admin inbox.
- **Prices (Kuo's)**: 一頁式 NT$4,000 起、商家官網 NT$15,000 起、
  全客製網站／系統 NT$40,000 起、Logo NT$6,000 起、品牌識別 NT$15,000 起、
  LINE Bot NT$5,000 起、AI 流程自動化 NT$15,000 起、社群代操 NT$3,000／月起、
  Google Maps + Ads NT$2,000／月起＋廣告費 15%; 影音剪輯 NT$3,000／支起、
  商品攝影 NT$400／件起、社群圖文 NT$800／則起; Notion NT$10,000 起;
  印刷依規格估算. Old $1.2K/$3.2K placeholders removed. Small print:
  未稅，主機、網域、廣告費、LINE／Notion 訂閱另計。
- **Advantages**: multi-cloud (AWS/GCP/Azure or your cloud), built around
  actual needs (scheduled jobs, relational/non-relational DB), security
  (firewall, IP controls) — plain client language.
- **4 languages**: zh/en/es/vi, explicit routes, header switcher, all seed
  copy translated (articles/products/pages/services). es/vi translations
  were written for this port from the zh/en originals.
- **Google tracking**: admin Settings → Google 追蹤 — GA4, GTM, Google Ads
  + conversion label, Search Console verification. Empty by default; tags
  only render when filled. No LLM, no API key.
- **Pages & menu**: pages/subpages CRUD (`/:lang/pages/:slug`), top-menu
  editor (rename/sort/hide/add, dropdown subpages), section toggles.
- **Quick-customise**: 5 presets + 6 theme colour sets in Settings;
  settings JSON export/import. Presets are service-focus presets built
  from the studio's own 4 groups (the Space's exact 5 industry preset
  names are admin-only in the Space and were not retrievable from its
  public config — see "Deferred / re-expressed" below).
- **De-AI**: plain human copy, no invented case studies (portfolio shows
  the 6 categories with 「案例待補」), no fake contact data (contact
  fields are empty until filled in Settings, front shows 「聯絡方式待補」),
  varied section rules and staggered cards instead of a uniform grid.

## Schema fixes (v2)

- `0001_init.sql`: articles/products are now `UNIQUE(slug, lang)` (was
  `UNIQUE(slug)` — the live D1 was actually created with a `status` column
  already, so the v1 "missing status" report did not match the repo file;
  the real remaining bug was the slug-only unique constraint breaking
  multi-language inserts).
- `store.save()` upserts by (slug, lang) in code, so admin create/update
  works on a v1-created database too.
- `0002_v2.sql`: creates `pages`, `settings`, `inquiries` and rebuilds
  articles/products with `UNIQUE(slug, lang)` (copy-preserving). The app
  also creates the v2 tables itself on first request (`ensureSchema`) and
  backfills missing es/vi seed rows, because the Workers git deploy does
  not run migrations.

## Deferred / re-expressed

- Space quick-customise **industry** presets: the Space stores its 5
  industry preset names in admin-only settings, not retrievable via the
  public config. Ported as 5 service-focus presets (均衡／品牌導向／網站系統導向／
  AI 自動化導向／行銷導向) that set theme colours + featured group, built
  only from services the studio actually offers. No preset invents services.
- Space login (owner sets own password, no default): the Hono admin keeps
  env-based `ADMIN_USER`/`ADMIN_PASSWORD` (Cloudflare Secrets) — changing
  that to a stored-password login is a separate auth change, not done here.
- Contact-form attachments: filename is recorded; file bytes are saved
  locally only (Workers has no disk). R2 upload is still the documented
  follow-up, not required to run.

## Verification (local, 2026-12-26, after a fresh reseed)

- `npm install` — ok. `npm run build` — ok (`dist/worker.js` 191.5kb).
- Routes, all 200 except where noted: `/` 302→`/zh`; `/zh`, `/en`, `/es`,
  `/vi`; `/zh|/en|/es|/vi/articles` and `/zh|/es/products`; all 3 article
  pages in zh/en/es/vi; product pages zh/en/es/vi; `/zh|/en|/es|/vi/pages/about|team|faq`;
  `/admin/login`, `/sitemap.xml` (includes es/vi article + page URLs),
  `/robots.txt`. Unauthenticated `/admin/articles` → 302 to login.
- Content: "BC Studio" on every language home; prices NT$4,000 / NT$15,000 /
  NT$40,000 / NT$6,000 起 present; zero occurrences of "BIGA", "$1.2K",
  "$3.2K", "App 開發" or 「依需求報價」 on /zh; no analytics tags render
  with empty tracking IDs; es/vi hero lines render correctly.
- Admin: login with `admin` / `change-me-please` → dashboard 200;
  `/admin/settings`, `/admin/menu`, `/admin/inquiries`, `/admin/pages`
  all 200. Created a test article in zh+en under one slug (200 both),
  updated it, created a test product in zh+es (200 both), submitted a
  contact form (inquiry appeared in the inbox), then deleted all three —
  deleted article/product return 404. Settings save with a GA4 test ID
  rendered the gtag snippet, clearing it removed the snippet; preset
  apply, settings export and menu rename round-trip all verified.
  Final local DB: 12 articles, 12 products, 12 pages (3 × 4 languages),
  0 inquiries (test data removed).

---

# v2.1 — Live-D1 seed fix (2026-12-26)

## What the live check found

After the v2 push (commit `ae80fe0e`), the live site served the new front
(`BC Studio`, prices, `/es` + `/vi` 200) but **every article / product /
page detail route was 404** and the live sitemap listed only the 12 static
URLs — the live D1 had **zero seed rows**. Root cause: the live D1 tables
were built by hand in the D1 console during the v1 deploy and do not
provably match `migrations/0001_init.sql` (the v1 report even claimed they
lacked `status`, which the file has). The first failing seed INSERT aborted
the whole seed and the error was swallowed by `app.js` (`.catch(() => {})`).

## Fix (src/store.js only)

- `save()` (D1 path) probes real columns with `PRAGMA table_info`
  (supported by D1) and only writes columns that exist, so a hand-built
  table missing columns no longer kills the write. `updated_at` is only
  touched when the column exists.
- `seedD1IfEmpty()` tries each row on its own and logs skips to the Worker
  console (`[seed] skipped …`) instead of aborting: one bad row never
  blocks the rest of the seed again.
- `ensureSchema()` now also creates `articles` / `products` (full v2
  schema, `UNIQUE(slug, lang)`) when the table is missing entirely.
- `row()` fills missing fields with `""` so templates never print
  "undefined" for a column the live table lacks.

## Verification (D1 path, local harness /tmp/d1-test/harness.mjs)

Real Hono app + `node:sqlite` behind a minimal D1-binding stub, three
scenarios:
- **fresh DB (no tables)**: 12 articles / 12 products / 12 pages, every
  route 200, 0 skips — full 4-language site.
- **old schema, all columns (UNIQUE(slug) only)**: 3 zh articles, 3 zh
  products, 12 pages; zh detail pages 200; en/es/vi article/product rows
  skipped (18× `UNIQUE constraint failed: articles.slug` / products) —
  expected until migration 0002 is applied to the live D1.
- **old schema, missing columns (no cover_alt / canonical_url / og_image)**:
  same result as above — the column probe works; sitemap gains 3 article
  + 3 product + 12 page URLs.
- Admin on old schema (`admin-test.mjs`): login 302, create zh article
  302 → view 200, update 302 → updated text visible, delete 302 → 404;
  creating an en article with an existing zh slug fails 500 (UNIQUE) —
  impossible on the old schema, works after 0002.
- Local JSON-path regression re-run after the fix: all routes 200
  (zh/en/es/vi, articles/products/pages in all 4 languages), unauth admin
  302, BC Studio ×3.

## Still needs a manual step (NOT done by this push)

Applying migration `0002_v2.sql` to the live D1 (rebuilds articles/products
with `UNIQUE(slug, lang)`) is what unlocks en/es/vi article + product rows
on the live site. It needs `npx wrangler d1 migrations apply studio-db
--remote` or the D1 console — Cloudflare access Muse does not have from
here. Until then the live site shows the full zh catalogue + all pages,
and en/es/vi article/product detail pages 404. Nothing else is blocked.

---

# v2.2 — Live products repair (2026-12-26)

## What the live check found after v2.1

v2.1 fixed articles + pages live (zh articles 200, sitemap gained the 3 zh
article URLs), but the zh products list stayed empty and every product
detail 404 — including zh. The live products table differs from the live
articles table in some way the v2.1 probe alone cannot fix: either it lacks
`status` (rows exist but are invisible to the published filter) or it has
an extra hand-typed NOT NULL column with no default (INSERTs fail). The
products list page itself confirmed zero product links.

## Fix (src/store.js only)

- `ensureSchema()` now REPAIRS a hand-built table: any expected column
  that is missing is added with `ALTER TABLE … ADD COLUMN` (D1 supports
  it), and the repair is logged (`[schema] added missing column …`).
- Rows seeded while `status` was missing got the `'draft'` default, so the
  seed re-publishes seed rows when — and only when — the status column was
  just repaired. It never overwrites an admin's deliberate draft on a
  healthy database.
- `save()` now also fills unknown NOT NULL columns that have no default
  with an empty value (`""` / `0`) on INSERT, so an extra hand-typed
  required column cannot block the write either.

## Verification (D1 path, local harness /tmp/d1-test/harness.mjs)

New scenario `old-products-broken` (products table: no `status` + extra
`price TEXT NOT NULL` with no default; articles on the old schema):
`[schema] added missing column products.status`, zh product page 200,
sitemap product URLs 3, pages 12. Regressions re-run: `old-missing-cols`
(repair added the 6 missing columns, zh products 200), `fresh` (12/12/12,
all 200, no warnings), `old-full-cols` (unchanged: zh only, 18 expected
UNIQUE skips). Admin test re-run on the old schema: create/update/delete
zh article all fine; en same-slug still 500 (expected until 0002). Local
JSON-path regression re-run: all routes 200 in all 4 languages.
