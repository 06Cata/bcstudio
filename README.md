# Studio Website — 工作室官網套版

Config-driven studio website template. Front site + admin, bilingual zh/en,
SEO fields (WordPress-plugin style) + AI optimisation suggestions panel.
Products are **showcase only — no cart, no checkout, no payment**.

Design: Biga editorial template — cream `#F2EFE9`, black sections, huge
condensed display type. Structure follows chimapp.com (hero → 4 services with
FAQ-style Q&A → portfolio → pricing → contact), all copy rewritten as
generic placeholder text so the template is sellable.

## Stack

- **Hono** (single app) — same code runs locally (Node) and on Cloudflare Workers
- **Cloudflare D1** (SQLite) on Workers; **JSON file** (`data/db.json`) locally — no D1/R2 needed to run locally
- **esbuild** bundles `src/worker.js` → `dist/worker.js` for Workers
- No frontend framework; server-rendered HTML + a small admin JS panel

## Rebrand (resale)

Edit **one file only**: `config/site.js` — name, tagline, contact email/LINE,
social links, colours, pricing tiers. No studio name is hard-coded in pages.

## Run locally

```bash
cp .env.example .env   # then change ADMIN_PASSWORD and SESSION_SECRET
npm install
npm run build
npm run dev            # http://localhost:8787/zh  (admin: http://localhost:8787/admin)
```

Default admin login (from `.env.example` — change it before any real use):
`admin` / `change-me-please`

Seeded on first run: 4 services, 4 portfolio items, 3 articles (zh+en),
3 products (zh+en). Articles/products are editable in the admin; edits are
saved to `data/db.json` locally.

## Deploy to Cloudflare (from GitHub)

1. Push this folder to a GitHub repo (do **not** commit `.env`).
2. Create the D1 database once:
   ```bash
   npx wrangler d1 create studio-db
   ```
   Paste the returned `database_id` into `wrangler.toml`, replacing the
   `00000000-...` placeholder.
3. Apply migrations:
   ```bash
   npx wrangler d1 migrations apply studio-db --remote
   ```
   Seed rows are inserted automatically on first request if the tables are empty.
4. In the Cloudflare dashboard, create a **Workers** service from the repo
   (or run `npx wrangler deploy`), then set secrets — never in code:
   ```bash
   npx wrangler secret put ADMIN_USER
   npx wrangler secret put ADMIN_PASSWORD
   npx wrangler secret put SESSION_SECRET
   ```
   Also set the `SITE_URL` var to your real domain in `wrangler.toml`.
5. (Optional, custom domain) In Cloudflare dashboard → Workers → your
   service → Settings → Domains → add your domain. Or use Cloudflare Pages
   with the same repo and a Workers function — the Workers route above is
   the supported path for this codebase.

## Image uploads

Admin upload saves to `public/uploads/` locally. Cloudflare Workers has no
writable disk, so on Workers uploads fall back gracefully (the URL field
stays editable). For production uploads, use **Cloudflare R2**: create an
R2 bucket, bind it in `wrangler.toml`, and point the admin upload at it —
not required to run the site.

## SEO

Per article, per product and per page: slug, meta title/description,
short-tail + long-tail keywords, OG title/description/image, canonical URL,
noindex toggle. `sitemap.xml` and `robots.txt` are generated automatically;
articles/products emit JSON-LD.

## AI optimisation suggestions

In the admin editor, click **「✦ AI 優化建議」** to open the side panel.
It analyses title/content/keywords with no external API key and returns a
0–100 score plus a checklist (title length, meta length, keyword in title /
first paragraph / headings, content length, image alt, internal links,
readability via content length, slug). **「一鍵套用」** applies the suggested
meta description. No external API or API key is used — the analysis is fully rule-based and runs locally.
