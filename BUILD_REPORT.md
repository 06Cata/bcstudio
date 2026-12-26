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
