# BC Studio — 工作室官網套版

Config-driven studio website template. Front site + admin, **4 languages
(zh / en / es / vi)**, SEO fields (WordPress-plugin style) + AI optimisation
suggestions panel. Products are **showcase only — no cart, no checkout,
no payment**.

Design: Biga editorial template — cream `#F2EFE9`, black sections, huge
condensed display type, with varied section rules (de-AI pass: sections do
not all look the same). Copy is plain, human wording: what we do, how, and
what it costs from. Brand: **BC Studio**.

## What's in v2 (2026-12-26)

- **Services from the studio's real SOP**: 6 categories consolidated into
  4 groups — 品牌與視覺 / 影音與內容 / 網站與系統 / AI 自動化與行銷 —
  all 25 sub-items, 10-step cooperation process, FAQs, contact form
  (name/company, Email/phone/LINE, service multi-select, budget, timeline,
  project needs, optional attachment) stored in the admin inbox.
- **Kuo's starting prices** (TWD, no 「依需求報價」 headline): 一頁式
  NT$4,000 起、商家官網 NT$15,000 起、全客製網站／系統 NT$40,000 起、
  Logo NT$6,000 起、品牌識別 NT$15,000 起、LINE Bot NT$5,000 起、
  AI 流程自動化 NT$15,000 起、社群代操 NT$3,000／月起、Google Maps +
  Ads NT$2,000／月起＋廣告費 15%. Small print: 未稅，主機、網域、
  廣告費、LINE／Notion 訂閱另計。
- **Advantages**: multi-cloud hosting (AWS / GCP / Azure or your cloud),
  built around actual needs (scheduled jobs, relational / non-relational
  DB), security from the start (firewall, IP controls).
- **Pages & subpages**: admin CRUD for standalone pages (parent/child,
  sort order), served at `/:lang/pages/:slug`.
- **Menu editor**: rename / sort / hide / add top-menu items and dropdown
  subpages; targets: service group, home section, page, articles,
  products, external link.
- **Quick-customise presets + 6 theme colour sets** in Settings; settings
  JSON export/import for copying a setup to the next client.
- **Google tracking** (Settings → Google 追蹤): GA4, GTM, Google Ads +
  conversion label, Search Console verification. All empty by default;
  tags only load when filled. No LLM, no API key.
- **4 languages**: explicit `/zh`, `/en`, `/es`, `/vi` routes, header
  switcher, all seed content translated. Articles/products are stored per
  language; admin editors have a language selector (zh/en/es/vi).

## Stack

- **Hono** (single app) — same code runs locally (Node) and on Cloudflare Workers
- **Cloudflare D1** (SQLite) on Workers; **JSON file** (`data/db.json`) locally — no D1/R2 needed to run locally
- **esbuild** bundles `src/worker.js` → `dist/worker.js` for Workers
- No frontend framework; server-rendered HTML + a small admin JS panel

## Rebrand (resale)

Edit **one file only**: `config/site.js` — name, tagline, contact email/LINE,
social links, colours, pricing tiers. Content (services, process, FAQs,
pages, nav) lives in `src/content.js`. No studio name is hard-coded in pages.
Admin Settings can also change brand, colours, theme, analytics and section
toggles without touching code.

## Run locally

```bash
cp .env.example .env   # then change ADMIN_PASSWORD and SESSION_SECRET
npm install
npm run build
npm run dev            # http://localhost:8787/zh  (admin: http://localhost:8787/admin)
```

Default admin login (from `.env.example` — change it before any real use):
`admin` / `change-me-please`

Seeded on first run: 4 service groups / 6 categories, 3 articles (zh/en/es/vi),
3 products (zh/en/es/vi), 3 starter pages (about / team / faq, 4 languages).
Articles/products/pages are editable in the admin; edits are saved to
`data/db.json` locally.

## Deploy to Cloudflare (from GitHub)

1. Push this folder to a GitHub repo (do **not** commit `.env`).
2. Create the D1 database once:
   ```bash
   npx wrangler d1 create studio-db
   ```
   Paste the returned `database_id` into `wrangler.toml`.
3. Apply migrations:
   ```bash
   npx wrangler d1 migrations apply studio-db --remote
   ```
   Seed rows are inserted automatically on first request if the tables are empty.
   Note: the deployed Workers service does **not** run migrations on git push.
   The app creates the v2 tables (`pages`, `settings`, `inquiries`) itself on
   first request (`ensureSchema`), and backfills missing es/vi seed rows, so a
   v1 database upgrades itself. Run migration `0002_v2.sql` manually when you
   want the schema in the migration history.
4. In the Cloudflare dashboard, create a **Workers** service from the repo
   (or run `npx wrangler deploy`), then set secrets — never in code:
   ```bash
   npx wrangler secret put ADMIN_USER
   npx wrangler secret put ADMIN_PASSWORD
   npx wrangler secret put SESSION_SECRET
   ```
   Also set the `SITE_URL` var to your real domain in `wrangler.toml`.
5. (Optional, custom domain) In Cloudflare dashboard → Workers → your
   service → Settings → Domains → add your domain.

## Schema notes (v2 fixes)

- `articles` / `products` are `UNIQUE(slug, lang)` in `0001_init.sql`
  (v1 had `UNIQUE(slug)` only, which broke multi-language inserts).
  `store.save()` also upserts by `(slug, lang)` in code, so admin
  create/update works even on a v1-created database.
- `0002_v2.sql` adds `pages`, `settings`, `inquiries` and rebuilds
  articles/products with `UNIQUE(slug, lang)` (copy-preserving).

## Image uploads

Admin upload saves to `public/uploads/` locally. Cloudflare Workers has no
writable disk, so on Workers uploads fall back gracefully (the URL field
stays editable; the attachment filename is still recorded on inquiries).
For production uploads, use **Cloudflare R2**: create an R2 bucket, bind it
in `wrangler.toml`, and point the admin upload at it — not required to run
the site.

## SEO

Per article, per product and per page: slug, meta title/description,
short-tail + long-tail keywords, OG title/description/image, canonical URL,
noindex toggle. `sitemap.xml` and `robots.txt` are generated automatically
(all 4 languages); articles/products emit JSON-LD.

## AI optimisation suggestions

In the admin editor, click **「✦ AI 優化建議」** to open the side panel.
It analyses title/content/keywords with no external API key and returns a
0–100 score plus a checklist (title length, meta length, keyword in title /
first paragraph / headings, content length, image alt, internal links,
readability via content length, slug). **「一鍵套用」** applies the suggested
meta description. No external API or API key is used — the analysis is fully rule-based and runs locally.
