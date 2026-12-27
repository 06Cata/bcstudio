# Build Report — Studio Website, Next.js version (BC Studio)

Date: 2026-12-26. Built for goal `goal_4c0dd33ee539`. Kuo asked for it
explicitly ("先給我nextjs", 2026-12-26 21:36 CST) after asking whether
Next.js can run on Cloudflare (yes — via the OpenNext adapter).

**This is a separate codebase to show her first. It is NOT deployed, and
it does NOT touch the live Hono site** (`workspace/goals/goal-2/files/studio-website/`,
GitHub `06Cata/bcstudio`, live D1 `studio-db`). Deployment is a later
decision for her.

## Stack

- **Next.js 15.5.31 (App Router) + React 19.1.0**, TypeScript (strict).
- **@opennextjs/cloudflare 1.21.2** adapter — `npx opennextjs-cloudflare build`
  produces `.open-next/worker.js` for Cloudflare Workers.
- **Cloudflare D1** (SQLite) via `getCloudflareContext()` (`env.DB` binding);
  **local JSON file `data/db.json`** in dev when no D1 binding is present.
- **Workers AI binding `AI`** for the admin AI-translate button (built-in,
  no API key). Without the binding the translate API honestly returns 501
  and never fakes a translation.
- Node v24.22.1 / npm 10.9.4 on this machine.

## What was built (feature parity with Hono v2.5)

- Front site, Biga editorial design (cream `#F2EFE9`, black sections, Anton
  display type, same CSS as the Hono version): hero (title stays
  「從數位，到 AI 轉型。」, subtitle 「設計師做視覺，工程師做系統，我們一起把想法變成能用的產品。」),
  4 service groups from 6 categories (all 25 sub-items, expandable FAQ per
  category), advantages (multi-cloud AWS/Google Cloud/Azure, per-need setup:
  scheduling, relational/non-relational DB, firewall + IP control), works
  (6 categories, marked 案例待補 — no invented cases), pricing with Kuo's
  prices (see below), 10-step process (no numbers inside the red step
  labels), FAQ, contact form (name/company, email/phone/LINE, services
  multi-select, budget, timeline, message, attachment name → admin
  inquiries inbox).
- 4 languages zh/en/es/vi, URL-prefixed `/[lang]`, header switcher on
  every page, header 後台/Admin button visible on all pages incl. mobile.
- Same seed content as Hono: 3 articles (`website-seo-checklist`,
  `from-digital-to-ai`, `how-to-brief-a-studio`) and 3 products
  (`studio-website-template`, `brand-identity-kit`, `ai-content-starter`)
  in all 4 languages, same pages (about/team/faq), same 4-group services.
  Contact info stays 待補 — never invented.
- Admin at `/admin`, Gmail login only (Google OAuth, allowlist-checked
  against the `admin_users` D1 table — see the Gmail login section
  below). No username/password login. CRUD for articles/products/pages with per-item slug/meta
  title+description/short-tail+long-tail keywords/OG/canonical/noindex.
- **4-language translation fields on every editor**: all four language
  panels (zh/en/es/vi) on one page, each with an AI 翻譯 button that
  translates from the main-language panel. On Cloudflare it calls Workers
  AI (`@cf/meta/m2m100-1.2b`) via the `AI` binding; locally / without the
  binding it returns 501 with an honest message and never fakes a
  translation. Lists show 中/EN/ES/VI ✓/缺 chips per item; save reports
  missing languages.
- **Rule-based AI SEO panel**: score 0–100 + the same 10-item checklist as
  the Hono version, computed client-side, one-click apply of the suggested
  meta description. No external API, no API key.
- Site settings (brand, contact, pricing, theme colours, section toggles),
  page/subpage + top-menu management, Google tracking fields (GA4, GTM,
  Google Ads + conversion label, Search Console — empty by default, tags
  only render when filled), settings JSON export/import, 5 quick-customise
  presets + 6 theme colour sets.
- SEO: `sitemap.xml` (48 URLs), `robots.txt`, JSON-LD on
  articles/products, per-page meta/OG/canonical/noindex.
- **Images**: every seed article/product/page and the homepage hero now
  has a real cover image — stable direct Unsplash URLs
  (`images.unsplash.com`, each verified HTTP 200 on 2026-12-26), labelled
  on the front site as 示意圖 (placeholder, to be replaced with her real
  work photos).

## Prices (Kuo's, 2026-12-26)

一頁式 NT$4,000 起、商家官網 NT$15,000 起、全客製網站／系統 NT$40,000 起、
Logo NT$6,000 起、品牌識別 NT$15,000 起、LINE Bot NT$5,000 起、
AI 流程自動化 NT$15,000 起、社群代操 NT$3,000／月起、
Google Maps + Ads NT$2,000／月起＋廣告費 15%、影音剪輯 NT$3,000／支起、
商品攝影 NT$400／件起、社群圖文 NT$800／則起、Notion NT$10,000 起。
Small print: 未稅，主機、網域、廣告費、LINE／Notion 訂閱另計。

## Hono bugs deliberately NOT repeated

- **Trailing slash**: the Hono site 404s on `/es/articles/` etc. Here a
  `middleware.ts` redirects any non-root trailing-slash URL to its
  no-slash version (308). Verified: `/zh/articles/` → 308 → `/zh/articles`,
  `/es/products/` → 308 → `/es/products`.
- **Schema**: `migrations/0001_init.sql` uses `UNIQUE(slug, lang)` for
  articles/products (NOT single-column slug UNIQUE).
- **Slow first request**: the Hono v2.5 bug was 50 sequential D1
  statements on every request. Here `lib/db.ts` does ONE cheap probe
  (`SELECT COUNT(*) FROM articles`) and only runs DDL + seed when the
  probe fails or tables are empty; a module-level flag skips even the
  probe on a warm isolate. No schema repair/seed work on every request.
- **Admin button**: visible header 後台/Admin button on all pages
  (outside `<nav>`, so it stays visible on mobile).

## File map

- `package.json` — Next 15.5.31, React 19.1, @opennextjs/cloudflare 1.21.2,
  wrangler 4.177.0, TypeScript 5.9.2 (all pinned).
- `next.config.ts` — `images.remotePatterns` for images.unsplash.com;
  `initOpenNextCloudflareForDev()` guarded to `NODE_ENV === "development"`
  (it fails during `next build` if unguarded — it tries to start a wrangler
  remote session without a token).
- `open-next.config.ts` — `defineCloudflareConfig()` (required by the
  adapter build; missing it was the first OpenNext build failure).
- `wrangler.toml` — Workers service `studio-website-nextjs`, D1 binding
  `DB` (`studio-db-nextjs`, database_id placeholder
  `00000000-0000-0000-0000-000000000000` — fill at deploy time), AI binding
  `AI`, `[vars] SITE_URL` placeholder. `[assets]` needs
  `html_handling = "none"` + `not_found_handling = "none"` with
  `run_worker_first` (the adapter enforces this — second build failure
  before it was set).
- `migrations/0001_init.sql` — fresh D1 schema (UNIQUE(slug, lang)).
  `migrations/0002_v2.sql` is copied from the Hono repo for reference only;
  a fresh `studio-db-nextjs` does NOT need it.
- `lib/db.ts` — D1 + local-JSON data layer (probe-once setup, seed on empty).
- `lib/auth.ts` — sha256 session-cookie auth (same scheme as Hono).
- `lib/seo.ts` — rule-based SEO analyser + JSON-LD (ported from Hono).
- `lib/data/` — seed/content/i18n/site ported verbatim from the Hono
  version (`// @ts-nocheck`, data only).
- `lib/images.ts` — verified Unsplash placeholder covers + hero.
- `lib/tracking.tsx` — GA4/GTM/Ads/Search Console as React components.
- `app/[lang]/` — layout (header/nav/lang switcher/admin button/footer),
  home, articles/products lists + detail pages, standalone pages,
  ContactForm (client, posts to `/api/contact`).
- `app/admin/` — login, articles/products/pages lists + 4-language editor
  (shared `components/EditorForm.tsx`), settings, menu, inquiries.
- `app/api/` — `contact` (inquiry save), `admin/login`, `admin/logout`,
  `admin/translate` (Workers AI or honest 501), `admin/settings/export`.
- `middleware.ts` — trailing-slash redirect.
- `app/sitemap.ts`, `app/robots.ts`.

## Verification (local, 2026-12-26)

- `npm install` — ok (318 packages). Two version fixes along the way:
  `@cloudflare/workers-types@4.20261218.0` does not exist (now 5.20261223.1);
  `@opennextjs/cloudflare@1.21.2` needs `next >=15.5.31 <16` (now 15.5.31).
- `npm run build` — passes (all routes listed, all dynamic `ƒ`).
- `npx opennextjs-cloudflare build` — passes ("Worker saved in
  `.open-next/worker.js`", "OpenNext build complete"). Two fixes along the
  way: added `open-next.config.ts`; set `[assets] html_handling /
  not_found_handling = "none"` in wrangler.toml.
- Prod server smoke test (`npx next start -p 3002`), all 200 except where
  noted: `/` 307 → `/zh`; `/zh` `/en` `/es` `/vi`; article/product lists
  in all 4 languages; all 3 article detail pages zh/en/es/vi; all 3
  product detail pages zh/en/es/vi (incl. `/vi/products/studio-website-template`);
  `/zh/pages/about`, `/en/pages/team`, `/es/pages/faq`, `/vi/pages/about`;
  `/admin/login` 200; `/sitemap.xml` 200 (48 URLs); `/robots.txt` 200.
- Trailing slash: `/zh/articles/` → 308 → `/zh/articles`;
  `/es/products/` → 308 → `/es/products`. (Hono 404s on these.)
- Admin: unauthenticated `/admin/articles` → 307 → `/admin/login`; login
  with `admin` / `change-me-please` → 303 + HttpOnly cookie;
  wrong password → 401; authed `/admin/articles` 200 with all 3 seed
  slugs and 中 ✓ / EN ✓ / ES ✓ / VI ✓ chips, 0 缺; `/admin/products`,
  `/admin/pages`, `/admin/menu`, `/admin/settings`, `/admin/inquiries`
  all 200 authed, 307 unauthed.
- Create-then-delete (via the admin save/delete handlers): test article
  created → front `/zh` + `/en` detail pages 200 → deleted → front 404,
  no trace left in `data/db.json` (verified by the admin build).
- Contact form POST → 200, inquiry appeared in `/admin/inquiries`, then
  removed — final local DB: 12 articles / 12 products / 12 pages,
  0 inquiries.
- Translate without AI binding: `POST /api/admin/translate` (authed) →
  501 `{"error":"Workers AI 未設定：正式站部署到 Cloudflare 後才可使用 AI 翻譯"}`;
  unauthenticated → 401. The Workers AI path (real translation) could NOT
  be verified locally — there is no AI binding outside Cloudflare; it is
  code-reviewed only and must be checked on the first Cloudflare deploy.
- Front checks: header `adminbtn` present on `/zh`; 7 distinct Unsplash
  image URLs render on the homepage; JSON-LD present on article pages;
  示意圖 caption shown under cover images.
- `data/db.json` was created by the local JSON fallback during smoke
  testing (seeded state, test data removed). It is gitignored.

## How to run locally

```bash
cp .env.example .env   # change SESSION_SECRET (and fill GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET for admin login)
npm install
npm run dev            # http://localhost:3000/zh — admin: /admin
# or production: npm run build && npm run start
```

Admin login is Gmail-only (Google OAuth, allowlist-checked). There is no
default admin account and no password login (removed 2026-12-26, see the
section below).

## How to deploy to Cloudflare (NOT done — needs Kuo's decisions, see below)

1. Decide: new repo (e.g. `06Cata/bcstudio-nextjs`) or a branch of the
   existing repo? The Hono live site must keep working until she decides.
2. Push this folder to GitHub (do not commit `.env`).
3. `npx wrangler d1 create studio-db-nextjs` → paste the returned
   `database_id` into `wrangler.toml` (currently the placeholder
   `00000000-0000-0000-0000-000000000000`).
4. `npx wrangler d1 migrations apply studio-db-nextjs --remote`
   (runs `migrations/0001_init.sql`; seed rows auto-insert on first
   request — the app also seeds a fresh DB itself).
5. `npm run deploy` (runs `opennextjs-cloudflare build` then deploy), or
   connect the repo in the Cloudflare dashboard as a Workers service.
   Set secrets `SESSION_SECRET`, `GOOGLE_CLIENT_ID`,
   `GOOGLE_CLIENT_SECRET`; set `SITE_URL` to the real domain. The
   Workers AI binding needs no key. (Old `ADMIN_USER` /
   `ADMIN_PASSWORD` secrets are unused since the password login was
   removed and can be deleted.)
6. Verify on the deployed URL: all 4 languages, admin login, one AI
   translation (the path that could not be tested locally), trailing-slash
   redirect, sitemap.

## Admin database viewer (added 2026-12-26, after the Next.js deploy)

- New admin page **`/admin/database`**, linked in the admin nav as 「資料庫」.
  Kuo approved it ("好", 2026-12-26 22:23 CST): she wants to open the
  database inside the admin and see the articles clients write via CRUD.
- Read-only viewer over the app's own DDL tables (articles, products,
  pages, settings, inquiries): per-table row count plus a table of rows
  (id, slug, lang, title, status, updated_at for articles/products/pages;
  key + truncated value preview for settings; id, name, email, services,
  status, created_at for inquiries). Language filter (all/zh/en/es/vi) and
  text search across slug/title for articles/products/pages. Capped at 100
  rows per table. No edit, no delete, no SQL input box — raw SQL is never
  accepted from the browser. Behind the same admin auth (unauthenticated
  redirects to /admin/login).
- No schema change: reads through the existing `listAll` / `listInquiries` /
  `getAllSettings` helpers in `lib/db.ts`. The repo's
  `migrations/0001_init.sql` + `0002_v2.sql` remain incompatible with the
  app's DDL and must not be re-run against the live D1.

## Still placeholder (Kuo to replace)

- All cover/hero images are Unsplash placeholders, labelled 示意圖 —
  replace with her real work photos, team photos and product shots.
- Contact details are empty (聯絡方式待補) until filled in admin Settings.
- Works/cases are 案例待補 — no fake cases invented.
- `wrangler.toml` has a placeholder `database_id` and placeholder
  `SITE_URL`.

## Gmail login + admin-users allowlist (added 2026-12-26, Kuo 22:37 CST)

Kuo's requirement, in her words: the site will later be sold/given to
different owners, so there must be a table managing permissions — only
people in the table can log in to the admin. Login method confirmed:
Gmail.

- **New D1 table `admin_users`** (created in code by `lib/db.ts`, same
  pattern as the other tables — `CREATE TABLE IF NOT EXISTS` + seed only
  while empty, never on every request): `id INTEGER PRIMARY KEY
  AUTOINCREMENT, email TEXT NOT NULL UNIQUE (lowercased), name TEXT
  NOT NULL DEFAULT '', role TEXT NOT NULL DEFAULT 'editor', created_at
  TEXT NOT NULL DEFAULT (datetime('now'))`. Seeded with one row:
  `catalinakuowork@gmail.com`, role `owner` (Kuo — her work Gmail, the
  Cloudflare/GitHub account owner). The repo migrations
  (`migrations/0001_init.sql` + `0002_v2.sql`) remain incompatible with
  the app's DDL and were NOT touched or re-run for this.
- **Roles**: `owner` (manage the users table + everything), `admin`
  (content; the users page is owner-only, so today admin == editor for
  content), `editor` (content only). Enforcement today: only owners can
  open `/admin/users`; every admin page re-checks the allowlist on each
  request, so removing a user revokes them immediately.
- **Google login — plain OAuth2, no new dependency** (`lib/google-oauth.ts`).
  Why not Auth.js (NextAuth v5): this codebase has zero auth dependencies
  and its session is a single cookie (`lib/auth.ts`); Auth.js would add
  the next-auth package, route handlers and session tables, and its Edge /
  Workers runtime support under OpenNext is finicky. Google's OAuth2 code
  flow is three `fetch()` calls (authorize redirect, token exchange at
  `oauth2.googleapis.com/token`, userinfo at
  `openidconnect.googleapis.com/v1/userinfo`) — fetch-only, so it runs
  unchanged in the Workers runtime and reuses the existing cookie scheme.
  After Google login the email (lowercased) is checked against
  `admin_users`; not in the table → denied with a clear
  「此帳號沒有後台權限」 message, no session. In the table → an
  HMAC-signed cookie (`studio_google`, email + role + 8h expiry, key =
  `SESSION_SECRET`). The login page shows only a prominent
  「使用 Gmail 登入」 button (only when `GOOGLE_CLIENT_ID` +
  `GOOGLE_CLIENT_SECRET` are set; otherwise a note that Google login is
  not configured yet). **There is no username/password login any more**
  (removed 2026-12-26, see the section below). Logout clears the
  Google session cookie.
- **Users management page `/admin/users`** (owner only, linked in the
  admin nav as 「使用者」 only for owners): lists users with roles, add
  by email + name + role, remove with guards — cannot remove the last
  owner, cannot remove your own row from a Google login.
- **Handover flow for a future owner**: an existing owner opens
  `/admin/users`, adds the new owner's Gmail, then removes Kuo's row.
  The Kuo seed only fires while the table is empty, so it does not come
  back after removal.
- **Local verification (2026-12-26, all passed)**:
  - `npm run build` passes; new routes `/admin/users`,
    `/api/auth/google`, `/api/auth/google/callback` in the route list.
  - Allowlist unit test (real `lib/db.ts` functions, tsx, 14 checks):
    seeded owner exists, lookup case-insensitive, out-of-table/empty
    email → null, add editor (stored lowercased), duplicate/invalid
    email/invalid role throw, `countOwners` 1, remove works, owner
    survives cleanup. Test scripts deleted after the run; test user
    removed from `data/db.json` (verified 0 rows left).
  - HTTP smoke tests (prod server): unauthenticated `/admin/users` →
    307 to login; `/api/auth/google` without credentials → 303 to
    `/admin/login?error=google-not-configured`; callback without
    code/state → 303 `?error=google-failed`; password login → 303;
    owner session sees `/admin/users` 200 with Kuo's row + add form and
    the 「使用者」 nav link; editor session (signed test cookie) gets
    `/admin/articles` 200 but `/admin/users` shows the owner-only message
    and the nav hides the link; wrong-secret cookie → 307 login; login
    page shows the 「尚未設定 Google 登入」 note (button hidden until
    configured); `/en`, `/es`, `/vi`, `/admin/database` still 200.
  - **NOT verified locally**: the real Google button flow (no Google
    OAuth client exists yet) — the authorize redirect, code exchange and
    userinfo calls are code-reviewed only. First live test must click the
    Gmail button after the secrets are set.
- **Still to do (Kuo + deploy)**:
  1. Create the Google Cloud OAuth client (steps below) and set
     `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` as Cloudflare secrets
     on the `studio-website` service (never in the repo; `.env.example`
     has empty placeholders).
  2. Authorized redirect URI (exact): `https://studio-website.catalinakuowork.workers.dev/api/auth/google/callback`.
  3. Google Cloud steps: console.cloud.google.com → new or existing
     project → APIs & Services → OAuth consent screen → User type
     External → fill app name / user support email /
     developer contact email → add scopes `openid`, `email`, `profile`
     → add test users if the app stays in Testing (only test users can
     log in while in Testing; publish the app to let any allowlisted
     Gmail in) → Credentials → Create Credentials → OAuth client ID →
     Application type **Web application** → Authorized redirect URIs →
     paste the URI above → Create → copy Client ID + Client Secret into
     the Cloudflare secrets → redeploy → click 「使用 Gmail 登入」 on
     `/admin/login` and confirm Kuo's Gmail enters the admin.
  4. Password login removed 2026-12-26 (see the section below) — Gmail
     login is now the only way in; the Cloudflare secrets `ADMIN_USER`
     / `ADMIN_PASSWORD` are unused and can be deleted.
- Pushed to GitHub (commit SHA in the deployment record in
  `WORKFLOW.md` / `GOAL.md`).

## Privacy policy page (2026-12-26, for Google OAuth publishing)

- **Why**: the Google OAuth consent screen is in Testing; publishing it to
  Production needs an app homepage URL (the site root) and a privacy policy
  URL. This change provides the privacy page.
- **What**: new standalone page, slug `privacy`, in all 4 languages
  (`/zh/pages/privacy`, `/en/pages/privacy`, `/es/pages/privacy`,
  `/vi/pages/privacy`), seeded in `lib/data/content.ts` next to about/team/faq.
  Short, honest, plain language: what is collected (admin Google login —
  email + name only, allowlist-checked; inquiry form data — reply only;
  GA4/Ads/GTM only when the admin fills the IDs, currently empty/not
  loaded), what is NOT done (no selling/sharing, no marketing to third
  parties), storage + deletion (data lives in the site's own DB; contact
  email marked 待補 — the site has no real contact email yet, update the
  page when Kuo supplies one), and that the site is both the studio's site
  and a sellable template demo. No invented address, phone or email.
- **Footer**: privacy link added to the footer on every language, next to
  Admin / Sitemap (隱私權政策 / Privacy Policy / Política de privacidad /
  Chính sách bảo mật). Sitemap auto-includes the page (it lists published
  pages from the DB).
- **Live-DB catch-up (`lib/db.ts`)**: the full seed only runs on a
  fresh/empty DB, so a new seed page would never reach the live D1
  (already seeded). Added `ensureSeedPages()` — `INSERT OR IGNORE` for any
  missing seed page by (slug, lang), run once per isolate inside
  `ensureSetup()` alongside `ensureAdminUsers()`; it never overwrites rows
  an admin has edited. Same rule applied to the local JSON dev store in
  `loadJson()`. No migration files touched (0001/0002 stay incompatible
  with `lib/db.ts` — never re-run them).
- **Local verification**: `npm run build` passes; prod server
  `/zh|en|es|vi/pages/privacy` all 200 with the policy content in the right
  language; footer link present on `/zh`; `/`, `/zh`, `/en`,
  `/admin/login`, `/zh/pages/about` still 200; sitemap lists 4 privacy
  URLs; local `data/db.json` now has 16 pages (privacy × 4 added by the
  upsert, nothing else changed).
- **Still to do (Kuo + publish)**: after the auto-deploy, open
  console.cloud.google.com → BC Studio project → OAuth consent screen →
  fill App homepage URL `https://studio-website.catalinakuowork.workers.dev`
  and Privacy policy URL
  `https://studio-website.catalinakuowork.workers.dev/zh/pages/privacy` →
  Publish app. Then any allowlisted Gmail can log in (not just test users).

## Password login removed (2026-12-26, Gmail-only admin)

- Kuo confirmed her Gmail login works (2026-12-26 23:23 CST) and had
  required that only people on the allowlist table can enter the admin,
  so the username/password login was removed entirely.
- Removed: the password form on `/admin/login` (login page now shows
  only the 「使用 Gmail 登入」 button plus the allowlist note);
  `POST /api/admin/login` (route deleted); the `adminCreds()` /
  `sessionToken()` helpers and the `studio_session` cookie check in
  `lib/auth.ts` (Google session cookie `studio_google` is now the only
  session; `SESSION_SECRET` is still read to sign it); the
  `studio_session` clearing in `POST /api/admin/logout`; `ADMIN_USER` /
  `ADMIN_PASSWORD` from `.env.example` and the deploy/run docs.
- Kept untouched: the Google OAuth flow, the `admin_users` allowlist
  (incl. the Kuo owner seed), `/admin/users`, and the Google session
  mechanism. A Google login still may not remove its own row — another
  owner must do it.
- **Cloudflare cleanup (Kuo, dashboard)**: the secrets `ADMIN_USER` and
  `ADMIN_PASSWORD` on the `studio-website` service are no longer read
  by the app and can be deleted. Do NOT delete `SESSION_SECRET` (still
  signs Google sessions), `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
  or `SITE_URL`.
- Local verification: `npm run build` passes; unauthenticated
  `/admin/*` → 307 to login; login page has no password fields and no
  form posts to `/api/admin/login`; a signed Google session cookie
  still enters the admin (owner session: `/admin/users` 200,
  `/admin/database` 200, `/zh` + `/en` 200); `POST /api/admin/login`
  → 404. (Verification details in the deployment record.)

## Language-switch slowness fix (2026-12-26, Kuo 23:25 CST: 切換語系 loading 很久)

- Symptom: switching languages on the live site took seconds. Measured
  from Muse's VM by curl, 2026-12-26 23:25 CST: `/zh` TTFB 5.41s,
  `/en` 6.18s, `/es` 1.31s, `/vi` 3.46s; repeat runs still slow
  (`/zh` 6.45s, `/en` 6.65s) — not a one-off cold start. Page sizes
  ~76–85KB. Local render was already fast (warm prod server ~25–35ms
  TTFB), so the cost was Workers/D1-side, not rendering.
- Root cause: the same class of bug the Hono v2.5 site had earlier the
  same day (10–11s TTFB, fixed with a probe-first check). On every fresh
  Cloudflare isolate, `ensureSetup()` ran `ensureAdminUsers()` (CREATE
  TABLE + COUNT) and `ensureSeedPages()` (one sequential
  `INSERT OR IGNORE` per seed page — 16 rows, 4 slugs × 4 languages),
  and each homepage request also read settings three times (layout +
  `generateMetadata` + page). A D1 statement-count harness (real
  `lib/db.ts` against a node:sqlite D1 stub) measured a cold isolate
  against a seeded DB at **24 sequential D1 round trips** per homepage
  (probe 1 + admin 2 + seed pages 16 + settings 3 + articles 1 +
  products 1); warm isolate 5. The site gets almost no traffic, so
  Cloudflare evicts isolates quickly and nearly every request pays the
  cold-isolate cost. The language switcher also used plain `<a href>`,
  forcing a full document reload (fresh JS/CSS, fresh server round
  trip) on every switch.
- Fix (`lib/db.ts`, `app/[lang]/layout.tsx`, new
  `app/[lang]/loading.tsx`):
  - New `batchOrSeq()` helper: runs several statements in ONE D1 round
    trip via `d1.batch()` (falls back to sequential when the binding
    has no `batch`). `ensureAdminUsers()` is now one batch (CREATE +
    COUNT) plus an INSERT only when the table is actually empty.
  - `ensureSeedPages()` now does one `SELECT slug, lang FROM pages`
    and batch-inserts only the rows that are actually missing — zero
    extra writes when nothing is missing.
  - `getSiteSettings()` wrapped in React `cache()`: layout +
    `generateMetadata` + page share one settings read per request
    (3 → 1). Safe for admin actions: every action reads settings
    before its own `setSetting`, then redirects, so the next render is
    a fresh request.
  - Language switcher (plus logo and main nav) now uses `next/link`
    for client-side navigation instead of full reloads; a minimal
    `app/[lang]/loading.tsx` shell shows instantly while the new
    language streams in. No forced prefetch (would triple server load
    on a low-traffic site).
- No copy, prices, brand, auth, or D1 schema changed. Migrations
  untouched (still incompatible with `lib/db.ts`, never re-run).
- Verification (harness, same D1 stub): cold isolate on a seeded DB
  **24 → 10 counted round trips** (the harness counts each statement
  inside a batch separately, so the real number is ~6: probe 1 + admin
  batch 1 + seed-page SELECT 1 + settings 1 + articles 1 + products 1);
  warm isolate 5 in the harness (3 in a real Next.js request, where
  React `cache()` dedupes). Local prod server after the fix: warm
  homepages 17–25ms TTFB all 4 languages (before: 25–35ms); article /
  product / page detail routes 10–23ms; `/admin/login` 200,
  `/admin/database` and `/admin/users` 307 to login when logged out;
  zh/en/es/vi content verified on the right pages.
- Live re-measurement after deploy (2026-12-26 ~23:32 CST, curl from
  Muse's VM, commit `80f92f25` confirmed live via the `Loading…` shell):
  run1 /zh 1.77s, /en 1.61s, /es 1.65s, /vi 1.55s; run2 /zh 1.66s,
  /en 0.70s, /es 1.83s, /vi 2.00s; run3 /zh 1.53s, /en 1.52s, /es 1.55s,
  /vi 1.69s. Spot: article 1.01s, product 1.78s, `/admin/login` 0.84s,
  `/zh/articles/` 308 in 0.79s. Before the fix the same probe gave
  /zh 5.41/6.45s, /en 6.18/6.65s, /es 1.31s, /vi 3.46s — so ~3–4×
  faster and far more consistent, but still ~1.5s, not sub-second.
  The 308 (middleware only, no D1) at 0.79s shows a ~0.8s floor from
  worker cold start + TLS/network from the measuring VM; the remaining
  ~0.8s was the three sequential D1 reads per homepage. Round 2 below
  attacks exactly that.
- Round 2 (same night, pushed as a second commit): `list()` and `get()`
  in `lib/db.ts` are now also React-`cache()`d (front reads only —
  admin writes go through `save()`/`remove()` and redirect to a fresh
  request), so a detail page's `generateMetadata` + component fetch of
  the same row is one D1 read instead of two; the homepage and the
  article/product detail pages now run their independent reads with
  `Promise.all` instead of sequentially. Verified in a real Next.js
  request with temporary body-execution logging (reverted afterwards):
  `/zh` executed `getAllSettings` once + `list` articles once +
  products once (was 3 settings reads); `/en/articles/...` executed
  `getAllSettings` once + `get` once (was 2 identical row reads).
  Local prod after round 2: warm homepages 16–23ms all languages;
  detail/list routes 10–20ms; admin login 200, database/users 307
  when logged out.
- Live re-measurement after the round-2 deploy (2026-12-26 ~23:40 CST,
  commit `e39d408c`, measured twice — 200s after the push and again
  several minutes later): run1 /zh 1.68s, /en 1.38s, /es 1.90s,
  /vi 1.65s; run2 /zh 1.64s, /en 1.49s, /es 0.72s, /vi 1.65s; run3
  /zh 1.54s, /en 1.62s, /es 1.56s, /vi 2.17s; re-measure minutes later:
  /zh 1.62/1.46s, /en 1.48/2.02s, /es 1.52/0.62s, /vi 1.79/1.73s.
  Spot: article 1.87s, product 1.85s, `/admin/login` 0.57s,
  `/zh/articles/` 308 in 0.43s (0.74s on re-check). Median still
  ~1.5–1.6s — round 2 did NOT move live TTFB.
- Honest conclusion: the D1-read count is no longer the bottleneck.
  The remaining ~1.5s is per-request fixed cost: the Worker/Next.js
  isolate cold start on a near-zero-traffic site (almost every request
  gets a fresh isolate) plus TLS/network from the measuring VM. Proof:
  occasional warm-isolate requests land at 0.62–0.72s, and the
  middleware-only 308 (no D1, no rendering) still takes 0.43–0.79s.
  Further code-level D1 trimming will not help; getting consistently
  under ~1s would need a different lever (e.g. static/ISR rendering
  served from cache, or keeping isolates warm), which is a bigger
  change and was not done here. What DID improve: worst case 6.6s →
  ~2.2s, median ~5s → ~1.6s, and language switching is now
  client-side with an instant loading shell, so it feels faster than
  the TTFB number alone suggests.

## Front-site caching / ISR (2026-12-27, Kuo 00:06 CST: 前台是快取，後台有更動前台也要動)

- Mechanism: the OpenNext adapter's default incremental cache is a
  `"dummy"` (no-op), so plain `revalidate` exports would do nothing.
  This change wires a real one: a custom D1-backed incremental cache
  (`lib/cache/d1-incremental-cache.ts`, new file) implementing the
  adapter's `IncrementalCache` interface, mirroring the stock R2
  cache's behaviour (entries stored as JSON text, keyed by sha256 of
  buildId + cache type + Next.js cache key, so every deploy starts
  with an empty effective cache). Chosen over the documented R2 setup
  because the site already has a D1 database and no R2 bucket exists
  (creating one would be a new Cloudflare resource, and a deploy
  referencing a missing bucket fails). D1 is strongly consistent, so
  revalidation applies immediately. Limits checked against Cloudflare
  docs: 2 MB max row/string, 100 KB max SQL statement (bound
  parameters keep statements tiny), free tier 500 MB/DB, 5M rows
  read/day, 100K rows written/day, 50 queries per Worker invocation.
  If the `next_cache` table or the DB binding is missing, `get()`
  returns null (a miss) and `set()`/`delete()` are ignored — the page
  simply renders dynamically. New DDL in `lib/db.ts` (not migrations):
  `next_cache (cache_key TEXT PRIMARY KEY, value TEXT NOT NULL,
  updated_at INTEGER NOT NULL)` and `revalidations` (same schema the
  `opennextjs-cloudflare deploy` populate step creates).
- Tag cache: the stock `d1NextTagCache` from the adapter, bound to the
  SAME D1 database under a second binding `NEXT_TAG_CACHE_D1`
  (`wrangler.toml`, same database_id `ad7979be-...`). It powers
  on-demand revalidation. No queue (only needed for time-based
  revalidation), no cache interception / purge (no custom-domain zone
  for purge, and interception without purge could serve stale pages
  after an edit).
- Front routes: `app/[lang]/layout.tsx`, `page.tsx`,
  `articles/page.tsx`, `articles/[slug]/page.tsx`,
  `products/page.tsx`, `products/[slug]/page.tsx`,
  `pages/[slug]/page.tsx`, `app/sitemap.ts` now use
  `export const revalidate = false` (cache indefinitely until an
  admin edit revalidates). The `[lang]` routes additionally need
  `export const dynamic = "force-static"`: with dynamic segments and
  no `generateStaticParams`, `revalidate` alone left the routes fully
  dynamic (proven: prerender manifest had no front routes and
  `next_cache` stayed empty). With `force-static` they render on
  demand at runtime and are then cached. Build now shows all front
  routes ○ Static; admin/API routes stay ƒ Dynamic. Admin pages,
  `/admin/database`, `/admin/users`, login and API routes keep
  `force-dynamic` and are never cached.
- Invalidation (`lib/admin-actions.ts`, `revalidatePath` calls added
  before each trailing `redirect()`): `saveItem` revalidates the
  homepage + the item's list + its detail page in all 4 languages +
  `/sitemap.xml`, capturing pre-save slugs so a rename also
  invalidates the old URLs; `deleteSlug` / `deleteItem` do the same
  (item looked up first for its slug); `saveSettings`, `applyPreset`,
  `importSettings`, `saveMenu`, `deleteMenuItem` call
  `revalidateAllFront()` (layout purge of the whole language subtree
  + sitemap), because settings/menu change the layout itself.
  Inquiries and admin-user actions need no calls (never on the front).
  Gotcha found in testing: `revalidatePath("/sitemap.xml", "page")`
  writes tag `_N_T_/sitemap.xml/page`, which matches none of the
  sitemap entry's tags, so the sitemap stayed stale; the fix is
  `revalidatePath("/sitemap.xml")` with no type (tag
  `_N_T_/sitemap.xml`, which the entry carries).
- Local verification (2026-12-27, `wrangler dev --local` against the
  built worker, local D1): `npm run build` + `opennextjs-cloudflare
  build` pass. 2nd request to `/zh` returns `x-nextjs-cache: HIT`
  in 0.037s (1st: 0.54s) and a row appears in `next_cache` (119 KB).
  End-to-end via the REAL `saveItem`/`deleteSlug` (temporary test
  route + forged owner Google cookie, both deleted afterwards):
  creating an article makes it appear immediately in the zh list,
  zh + en detail pages (even though the 404 for that slug had been
  cached before creation — the cached not-found entry is invalidated
  too), and the sitemap (zh + en URLs); the homepage goes MISS then
  HIT; the admin list shows it fresh. Deleting it removes it from
  list, detail and sitemap at once, and the admin list too. D1 back
  to 12 articles afterwards. `/en`, `/es`, `/vi`, product detail,
  `/admin/login`, `/admin/database`, `/admin/users` all 200.
- Known pre-existing behaviour (NOT caused by this change): a missing
  article/product/page slug returns HTTP 200 with the 404 page
  content (soft 404) — the live site (still `force-dynamic` before
  this deploy) does the same, so it is an OpenNext/Workers quirk of
  `notFound()`, not an ISR regression. Content checks (title present
  / absent) are the correct verification, not status codes.
- **Live bug found after the first deploy (commit `7bd173ca`) and
  fixed here:** live TTFB did NOT improve (measured 2026-12-27
  ~00:35 CST, 3 runs each: /zh 2.30/1.93/2.43s, /en 3.03/2.07/2.78s,
  /es 2.37/2.03/2.07s, /vi 1.92/2.64/2.25s, article
  2.68/1.73/1.06s — median ~2.1s, worse than the pre-ISR ~1.6s) and
  every live response carried `x-nextjs-cache: MISS`, even back to
  back. The header's presence proved the new code WAS live; the
  cache simply never engaged. Root cause: `ensureSetup()` in
  `lib/db.ts` early-returns on a healthy seeded DB and only runs
  `runDDL()` (which holds the `next_cache` / `revalidations` CREATE
  TABLEs) on a fresh/empty DB — so the live D1 never got the cache
  tables, and every cache `get()`/`set()` failed silently (caught)
  into a perpetual MISS. Local testing had masked it because the
  local D1 was fresh and took the `runDDL` path. Fix: new
  `ensureCacheTables(d1)` (one batched round trip, two CREATE TABLE
  IF NOT EXISTS), called in `ensureSetup` on the healthy-DB path —
  the same pattern as `ensureAdminUsers`, which exists for exactly
  this reason. Verified locally under live-like conditions (cache
  tables dropped from a seeded local D1, then dev restarted): first
  `/zh` is MISS and re-creates both tables, second `/zh` is HIT in
  0.035s; the full save/delete end-to-end test passes again with no
  regression.
- Live TTFB after the fix deploy (measured 2026-12-27 ~00:50 CST,
  3 runs each, after a ~3-minute deploy wait): /zh MISS 2.50s → HIT
  1.56s → HIT 1.40s; /en MISS 2.55s → HIT 1.36s → HIT 1.75s; /es
  MISS 2.03s → HIT 1.88s → HIT 2.22s; /vi MISS 2.27s → HIT 1.87s →
  HIT 1.81s; article `/en/articles/from-digital-to-ai` MISS 0.97s →
  HIT 0.97s → HIT 1.41s. **Every repeat request is a cache HIT** —
  the cache engages live. Honest reading: HITs still take ~1.4–1.9s
  from this measuring VM, about the same as the pre-ISR median
  (~1.6s) — the render + D1 reads are gone, but the remaining cost
  is the Worker cold-isolate startup + TLS/network on a
  near-zero-traffic site, which caching cannot remove. What caching
  does buy: the server does almost no work per repeat visit (one D1
  row read instead of a full render), first-visit cost is paid once
  per deploy (new buildId empties the effective cache), and real
  visitors on warm isolates / closer edges will see the fast path
  more often. Getting consistently under ~1s from cold would need
  keeping isolates warm, which is a different lever and was not done
  here.

## Edge caching (2026-12-27, cache interception + regional Cache API)

- Why: ISR HITs still took ~1.4–1.9s live because every request
  booted the Worker, ran the Next.js server, and read D1. Dashboard
  Cache Rules cannot help: the site runs on workers.dev with no
  custom domain and no zone, so zone-scoped rules do not apply. The
  caching therefore lives in code, using the OpenNext adapter's own
  mechanisms — no new Cloudflare resource, no credentials.
- What changed (`open-next.config.ts` only, plus this report):
  `enableCacheInterception: true`, and the D1 incremental cache is
  wrapped in the adapter's `withRegionalCache(..., { mode:
  "long-lived" })` (Cache API, named cache `incremental-cache`,
  per data centre). The interceptor serves a cached full page
  (HTML or RSC payload) before the Next.js server runs, after
  checking the D1 tag cache; the regional layer makes the
  incremental-cache read a fast Cache API match instead of a D1
  read of the ~80 KB entry.
- Freshness (no zone purge needed): the D1 tag cache is the single
  source of truth. Admin edits already call `revalidatePath` in
  `lib/admin-actions.ts`, which marks the entry revalidated in the
  tag cache; the interceptor checks the tag cache on every hit
  (`bypassTagCacheOnCacheHit` is left at its safe default `false`,
  because no purge is configured), so a revalidated entry is never
  served — the request falls through, re-renders, and the new entry
  replaces the old one in D1 and in the Cache API. No change to
  `lib/admin-actions.ts` was needed. `/admin/*` and `/api/*` are
  dynamic (not in the prerender manifest) and are never intercepted;
  server actions (`next-action` header) and preview-mode cookies
  bypass the interceptor.
- Proof signal: intercepted responses carry
  `x-opennext-cache: HIT` (served from the edge cache) or `STALE`
  (served stale while revalidating); a freshly rendered page carries
  `x-nextjs-cache: MISS`. (The adapter emits `x-opennext-cache`;
  there is no supported hook to rename it to `x-edge-cache`, and a
  hand-rolled Worker wrapper would risk RSC/Vary correctness and
  break the `opennextjs-cloudflare deploy` flow, so the stock
  header is the signal.)
- Local verification (wrangler dev, real OpenNext worker):
  first `/zh` 0.06s HIT on repeat (first-ever request MISS);
  `/es` first `x-nextjs-cache: MISS`, second `x-opennext-cache:
  HIT`; article detail and `/sitemap.xml` HIT on second request;
  `/admin/login` never carries a cache header. End-to-end with the
  real `saveItem`/`deleteSlug` (temporary test route, deleted
  afterwards): creating an article appeared immediately in the zh
  list, zh + en detail pages, and the sitemap; deleting removed it
  from all three at once. RSC payloads are cached correctly too
  (first `text/x-component`, repeat `x-opennext-cache: HIT`, still
  flight data — never confused with HTML). Trailing-slash 308
  intact. Local D1 back to 12 articles / 12 products / 16 pages.
- Live TTFB after deploy (2026-12-27 ~01:05 CST, 3 runs each, after a
  ~3-minute deploy wait; first pass was cut short, second pass is the
  clean one): /zh MISS 1.48s → HIT 1.09s → HIT 0.86s, then HIT 1.73s /
  0.79s / 0.85s; /en MISS 1.62s → HIT 0.97s / 0.73s / 0.75s; /es MISS
  2.44s → HIT 1.59s / 2.05s; /vi MISS 2.15s → HIT 0.73s / 1.90s;
  article `/en/articles/from-digital-to-ai` MISS 2.44s → HIT 0.92s /
  1.03s. **Every repeat request is `x-opennext-cache: HIT`** — the
  edge cache engages live. Honest reading: HITs now run 0.73–2.05s,
  median ~0.9s, vs the ISR-only HITs' ~1.4–1.9s (median ~1.6s) — a
  real improvement, but not consistently under 1s. The remaining
  spread is cold-isolate startup + TLS/network from the measuring VM
  (a HIT still boots the Worker; the interceptor only skips the
  Next.js server and the D1 reads). `/admin/login` still 200 with no
  cache headers. What this buys: the server does almost no work per
  repeat visit, and warm-isolate / nearby-edge visitors see
  0.7–0.9s; getting every request under ~1s from cold would need
  keeping isolates warm, which was not done here.

## Homepage redesign (2026-12-27, Kuo 10:55 CST — she was looking at the live site)

Kuo's 7 requests, all done:
1. **Fewer services on the homepage** — the homepage now shows only the 4 big
   groups with their 1–2 medium sub-category names (`subs` on `serviceGroups`:
   品牌／平面設計＋印刷／實體設計；影音剪輯＋商品攝影；網站／系統開發；
   AI／自動化工具＋數位行銷 — 社群圖文行銷 folded into the group body text).
   No item lists, no price lines on the cards. A "查看完整服務與價格 →" link
   goes to the new services page.
2. **Hero sentence optimised** — `heroLine` is now 「我們做創意視覺、網站與
   AI 流程設計導入，依需求客製化工具，幫你把重複的手動工作自動化。」 in all
   4 languages. 你/您: the page already uses 你 everywhere (form reply
   「已收到你的詢問」, about page 「跟你溝通」), and Kuo's sentence uses 你 —
   so 你 throughout. Root layout metadata description updated to match.
3. **Services un-messed + moved below why-us** — homepage order is now hero →
   為什麼找我們 → services → works → process + FAQ → articles → contact.
   The 6-category detail (items, prices, FAQs) moved off the homepage entirely
   to the new `/[lang]/services` page (see below).
4. **為什麼找我們 rewritten** (3 items, titles + bodies, 4 languages):
   按需求與預算上雲「依需求與預算設計程式，自動部署上雲，之後要改不用等太
   久。」；先訪談，再設計資料庫「先訪談再設計：依需求規劃資料庫與系統架構，
   把維運也考慮進去。」；防火牆與 IP 管制「依需求與預算架設防火牆、限定 IP
   存取，幫你把門鎖好。」 Old multi-cloud/AWS wording is gone.
5. **合作方式 pricing block removed from the homepage** — the pricing tiers
   were NOT deleted: the data still lives in settings (`site.pricing`,
   admin-editable) and now renders on the **services page** instead
   (`/[lang]/services#pricing`, same cards + price note). Homepage has no
   `id="pricing"` section and no `.price` cards. The admin homepage-section
   toggles for 價格／產品 were removed too (SECTION_KEYS + SECTION_LABELS) —
   those homepage sections no longer exist.
6. **Process as a snake with arrows** — 10 steps in rows of 3, each row
   reverses direction (row 1 L→R, row 2 R→L, row 3 L→R, row 4 one card),
   → / ← arrows between cards and ↓ turn arrows at row ends
   (`.snake-row` / `.rev` / `.snake-arrow` / `.snake-turn` in globals.css).
   Mobile: single column, arrows rotate to ↓, turn arrows hidden. Step
   numbers are plain `.num` figures (01–10); there are no red labels, so the
   "no numbers inside red labels" rule is kept. Step names unchanged.
7. **DESIGN CONCEPT removed from the homepage** — the products showcase
   section headed DESIGN CONCEPT is gone from the homepage. Products still
   exist at `/[lang]/products` and detail pages; nothing else was deleted.

New route: `app/[lang]/services/page.tsx` (○ Static, `force-static` +
`revalidate = false`, same ISR pattern as other front pages; added to
sitemap.xml). It renders the 4 groups with all 6 categories (items, price
lines, FAQs) + the pricing tiers. Nav: `navHref` for targetType "services"
now returns `/[lang]/services#services-<group>` instead of the homepage
anchor; the stored menu in D1 is retargeted at read time in `getSiteSettings`
(the saved 合作方式 item pointed at `#pricing`, which no longer exists —
now `#process`). References to 合作方式那一區 in copy (FAQ answer, group
body, site descriptions) now point at the services page.

Local verification (2026-12-27, `npm run build` + prod server): build passes,
`/[lang]/services` ○ Static; /zh /en /es /vi homepages 200 with the new
sentence, why-us above services, services above work above process, no price
cards, no DESIGN CONCEPT, snake markup (4 rows, 2 reversed, 8 →, 2 ←, 3 ↓,
numbers 01–10); services page 200 in all 4 languages with all 6 categories,
items, price lines, FAQs and pricing; sitemap lists the services URLs;
`/admin/login` 200, unauthenticated `/admin/articles` 307, article/product
detail pages 200. (Raw-HTML text counts are doubled by the embedded RSC
payload — verified by reading the markup, not by counting occurrences.)

Push + live verification (2026-12-27 15:09 CST, Kuo tapped 「好，重新推送」):
commit `cc3b13e4` (13 files, main). The first push attempt had timed out on
its approval (`approval_expired`, nothing pushed); the retry was approved and
landed. Live (Workers auto-deploy, ~3 min after push): /zh 200 (1.47s first,
1.59s repeat), /en 200 (1.44s), /es 200, /vi 200, /zh/services 200 (1.71s
first, 1.20s repeat). Confirmed live: new hero sentence on /zh (and the
English version on /en); 為什麼找我們 renders before the services section;
no `id="pricing"` and no price cards on the homepage; no DESIGN CONCEPT on
the homepage; snake markup present (arrows + turns, steps 01–10); /zh/services
shows all 6 categories, pricing (NT$6,000 起) and FAQ.

## Services + works merged, mobile 3-column process (2026-12-27, Kuo 16:03 CST — after reviewing the live redesigned homepage)

1. **Services and portfolio merged on the homepage.** One section now
(`id="services"`, heading 服務與作品 / Services & Works / Servicios y
trabajos / Dịch vụ & dự án, new `servicesAndWorks` i18n key): the 4 service
groups in a 2×2 grid, each card keeping its number, title, body and 1–2
medium sub-category names, plus a 相關作品 (Related work) mini-list of
that group's portfolio items underneath. Portfolio items now carry a
`categoryId` (`lib/data/content.ts`) mapping them to the 6 service
categories, so brand-visual shows 品牌識別與平面設計 + 印刷品與活動物料,
video-content shows 影音剪輯與商品攝影, web-systems shows 商家官網與 Web 系統,
ai-marketing shows AI 工具與流程自動化 + Google Maps + Ads 與社群代操.
Portfolio titles are category titles only — no invented case studies;
real cases are still 待補, noted once under the grid (`casesPending`),
never per-card fake client names or images. The old separate services
(`OUR SERVICE`) and black works (`PORTFOLIO`) sections are gone from the
homepage — no duplicate headings. The standalone services page
(`/[lang]/services`) and products/portfolio pages are untouched; the
section order is now hero → 為什麼找我們 → services+works → process+FAQ
→ articles → contact. The 作品 nav item now points at `#services`
(`defaultNav` updated; stored D1 menus retargeted at read time in
`getSiteSettings`, same pattern as the earlier `#pricing` → `#process`
retarget). The admin homepage-section toggle for 作品 was removed
(`SECTION_KEYS` in `lib/admin-actions.ts`, `SECTION_LABELS` in
`app/admin/settings/page.tsx` — the merged section is governed by the
服務與作品 toggle); the `portfolio` i18n key is now unused on the
homepage (kept, harmless) and `ourService` is still used by the services
page heading.

2. **Mobile process is 3×3.** At ≤760px the snake rows become a grid
(`app/globals.css`): `grid-template-columns: 1fr auto 1fr auto 1fr` so
three step cards sit per row with small arrows between them; reversed
rows keep the snake order via `direction: rtl` on the row (reset to `ltr`
inside cards, so text stays left-to-right); the lone 10th step sits
centred in the middle column (`.snake-row.single`,
`grid-template-columns: repeat(3, 1fr)`, card in `grid-column: 2`).
Step text shrinks to fit the narrow cards (h3 15px, body 11px, num 26px,
card padding 10px 8px); arrows stay visible at 16px (→ / ← along a row,
↓ turns shown again at row ends — previously hidden on mobile).
Desktop layout unchanged (flex rows of 3 with snake arrows). No
horizontal overflow at 375px: columns are fractional (1fr) inside `.wrap`,
cards have `min-width: 0`, arrows are single glyphs in `auto` columns,
and all text is Chinese or wrappable words — verified in the built CSS;
no headless browser was available in this environment for a live
375px screenshot, so the overflow claim rests on that CSS reasoning.

Local verification (2026-12-27, `npm run build` + prod server): build
passes; /zh /en /es /vi homepages 200 with the merged 服務與作品 heading
in each language, `id="services"` present, `id="work"` gone, no OUR
SERVICE / PORTFOLIO headings, 相關作品 + 案例待補 present, all 6
portfolio titles under their groups, snake markup 4 rows (2 plain,
1 rev, 1 rev single), steps 01–10 all present; built CSS contains the
mobile grid rules (`1fr auto 1fr auto 1fr`, `.snake-row.single`,
`grid-column: 2`, `.snake-turn{display:block}`) inside
`@media(max-width:760px)`; /zh/services, /en/articles/from-digital-to-ai,
/en/products/studio-website-template, /admin/login all 200,
unauthenticated /admin/database and /admin/users 307. (Raw-HTML text
counts are doubled by the embedded RSC payload — verified by reading the
markup, not by counting occurrences.)

Push + live verification (2026-12-27 16:03 CST, Kuo asked for the change
after reviewing the live redesigned homepage): commit `d177012b`
(8 files, main; approval granted first time). Live (Workers auto-deploy,
~3 min after push): /zh 200 (2.89s first request), /en 200 (3.13s),
/es 200, /vi 200, /zh/services 200. Confirmed live: merged 服務與作品
heading on /zh (Services & Works on /en), `id="services"` present,
`id="work"` gone, no OUR SERVICE / PORTFOLIO headings, 相關作品 present,
snake markup 4 rows (2 plain, 1 rev, 1 rev single). First-request TTFB
~3s is the cold-isolate cost on a fresh deploy, not the cache — repeat
requests hit the edge cache as before.

## Visual Showcase removed, process cut to 9 steps (2026-12-27, Kuo 16:13 CST — after reviewing the live merged homepage)

- **Visual Showcase removed from the homepage**: the section headed
  `VISUAL SHOWCASE` was the latest-articles preview (3 article cards
  under `s.articles`). The whole block is gone from `app/[lang]/page.tsx`,
  including its `list("articles", l)` fetch — the homepage no longer reads
  articles at all. Visitors read articles via the nav / `/[lang]/articles`
  list page instead, which is untouched. The unused `showcase` i18n key was
  removed, and the dead admin homepage-section toggle `articles` was removed
  from `SECTION_KEYS` (`lib/admin-actions.ts`) and `SECTION_LABELS`
  (`app/admin/settings/page.tsx`), following the same precedent as the
  pricing/products toggles. The standalone articles list + detail pages,
  products pages and the merged 服務與作品 section are untouched.
- **Process 10 → 9 steps, all descriptions shortened**: 06 提案／測試 +
  07 修改調整 merged into one step 「提案測試與修改」 / "Review & Revise" /
  "Revisión y ajustes" / "Duyệt & chỉnh sửa" (review, test and revise are
  one pass in practice). Renumbered 01–09. Every body is now one short line
  (zh 12–14 chars each, well under the ~20-char aim; en/es/vi shortened to
  match). New list: 01 需求諮詢「先聊想做什麼、預算多少。」、02 需求確認
  「內容、範圍與優先順序寫清楚。」、03 提案／報價「做法、時程與報價一次列清。」、
  04 簽約／排程「簽約排程，重要節點先約好。」、05 設計／開發「依排程進行，進度隨時看得到。」、
  06 提案測試與修改「初版給你試用，依回饋調整。」、07 驗收「逐項核對清單，都到位才完成。」、
  08 交付／上線「檔案交給你，或網站正式上線。」、09 後續維護「上線後要改要加，傳訊息就好。」.
  Step data lives in one place (`processSteps` in `lib/data/content.ts`,
  only used by the homepage). The FAQ "可以修改幾次？" answer still makes
  sense (revision scope agreed in the proposal; first version refined on
  feedback) — no FAQ change needed. Step numbers stay plain `.num` figures,
  never inside a red label.
- **Snake cleanup**: 9 steps fill the 3×3 grid exactly, so the lone-10th-step
  special case is gone — removed the `single` class handling in
  `app/[lang]/page.tsx` and the `.snake-row.single` rules + comment in
  `app/globals.css`. Desktop rows of 3 with snake arrows and mobile 3-column
  grid are unchanged otherwise.

Local verification (2026-12-27, prod server): `npm run build` passes;
`/zh` `/en` `/es` `/vi` all 200 with 0 occurrences of VISUAL SHOWCASE /
MUESTRA VISUAL / TRƯNG BÀY and 0 of "showcase"; exactly 9 snake cards with
numbers 01–09 and the merged step 06 in all 4 languages; built CSS contains
the mobile grid rule (`grid-template-columns:1fr auto 1fr auto 1fr`) and 0
occurrences of `snake-row.single`; `/zh/services`, article/product detail
pages, `/zh/pages/privacy`, `/admin/login` 200; unauthenticated
`/admin/database` and `/admin/users` 307; `/zh/articles` list page 200.

Push + live verification (2026-12-27, Kuo 16:13 CST): commit `a531c3b8`
(7 files, main; approval granted first time). Live (Workers auto-deploy,
~3 min after push): /zh 200 (2.37s first request), /en 200 (2.15s),
/es 200 (2.21s), /vi 200 (2.55s) — first-request TTFB ~2.2–2.6s is the
cold-isolate cost on a fresh deploy (new buildId empties the cache), not a
regression. Confirmed live: 0 occurrences of VISUAL SHOWCASE / MUESTRA
VISUAL / TRƯNG BÀY on all 4 homepages; exactly 9 snake cards numbered
01–09 with the short copy and the merged step 06 in all 4 languages; 0
`snake-row single`; /zh/articles and /zh/services 200.

## 服務與作品列出全部 6 類、為什麼找我們手機版縮小 (2026-12-27 16:25, Kuo)

- **Services + works lists all 6 categories**: the merged homepage
  section no longer shows the 4 groups — it iterates the 6 `services`
  categories directly (品牌／平面設計、印刷／實體設計、影音／攝影、
  網站／系統開發、AI／自動化工具、數位行銷), each card with number
  01–06, title, body (including starting prices) and its related-work
  mini-list (portfolio matched by `categoryId`, exactly 1 per category;
  titles are category names, not invented cases; real cases still
  案例待補, noted once under the grid). `serviceGroups` stays only on
  the services page (grouping + nav anchors `#services-<group>`), so
  the nav is unaffected. New `.grid3x2`: 3 columns × 2 rows on desktop,
  2 columns × 3 rows on mobile (≤760px, gap 12px); mobile card text
  shrinks to fit the narrow cards (h3 19px, body 13px, num 36px,
  padding 14px 12px, ul padding-left 18px).
- **Why-us mobile compact (mobile only, desktop unchanged, no copy
  cut)**: section padding 44px → 22px, heading 38px → 30px,
  card padding 22px → 12px 14px, card title 26px → 18px, body
  16px → 13px / line-height 1.5, grid gap 18px → 10px. Estimated
  mobile section height ~710px → ~385px (about half, estimated from
  CSS sizes — no headless browser in this environment to measure a
  real 375px render). No horizontal overflow at 375px by the same
  CSS reasoning as the process grid (1fr columns + min-width:0 +
  Chinese text that breaks anywhere), stated honestly here.

Local verification (2026-12-27, prod server): `npm run build` passes;
`/zh` `/en` `/es` `/vi` all 200 with all 6 category names in each
language, 6 `services-<category>` anchors, `grid3x2` present, 6
相關作品 labels, 1 案例待補 note, `id="advantages"` present; built
CSS contains the mobile 2-column rule
(`grid-template-columns:repeat(2,1fr)`) and the `#advantages` compact
rules (padding 22px, h2 30px, card padding 12px 14px, card p 13px);
`/zh/services`, article/product detail pages, `/admin/login` 200;
unauthenticated `/admin/database` and `/admin/users` 307.

Push + live verification (2026-12-27, Kuo 16:25 CST): commit `f444642d`
(3 files, main; approval granted first time). Live (Workers auto-deploy,
~3 min after push): /zh 200 (2.09s first request), /en 200 (2.03s),
/es 200 (0.98s), /vi 200 (2.10s) — first-request TTFB ~1–2.1s is the
cold-isolate cost on a fresh deploy (new buildId empties the cache), not a
regression. Confirmed live: `grid3x2` present and 6 `services-<category>`
anchors on all 4 homepages, 0 old group anchors, all 6 category names in
zh and en, 6 相關作品 labels, 1 案例待補 note, `id="advantages"` present;
/zh/services 200.

## Services page: OUR SERVICE + 合作方式 merged (2026-12-27, Kuo 16:39 CST — with two phone screenshots of /zh/services)

Kuo asked to merge the services page's OUR SERVICE section and the
合作方式 section below it into one, using the 合作方式 layout (bordered
boxes with the big starting price and bullet list). Target confirmed as
the SERVICES page, not the homepage — the homepage's merged 服務與作品
section is untouched.

Change (3 files: `app/[lang]/services/page.tsx`, `app/globals.css`,
`lib/data/i18n.ts`): the 4 group sections and the separate `#pricing`
section are gone. One section (`id="services"`, `rule-dash`) now holds a
`grid2` of 4 bordered boxes, one per group, in the pricing-tier style:
`<details class="card" open>` — the summary is the 合作方式 face
(number, group title, big starting price, unit line, tier bullet points)
and the group's body + sub-category cards (items, price lines, FAQ
`<details>`) sit inside the same box. The box expands/collapses natively
(open by default, so nothing that was visible before is hidden); the
summary carries a toggle hint (`detailsOpen` / `detailsClose` i18n keys,
all 4 languages) that reads 收起 when open and 展開看內容、價格與常見
問題 when closed. Pricing tiers match groups by `id`
(brand-visual, video-content, web-systems, ai-marketing), falling back
to the same index if an admin-edited tier list ever loses an id.
`priceNote` + 開始聊聊 CTA stay below the grid. The separate 合作方式
heading is gone; the hero's OUR SERVICE is the section heading (the
hero intro 「四個大類，點開每一類看內容、價格與常見問題。」 is now
literally true). Nav anchors `#services-<group>` stay on the boxes
(`lib/front.ts` builds them the same way). No prices changed, no copy
rewritten except the two new hint strings.

No-content-lost check (local prod server, rendered HTML before vs
after): a sorted unique text-line diff of /zh/services and /en/services
shows ZERO lines removed — only the two new hint lines added (the
合作方式 heading text still appears only as the nav item, retargeted to
`/#process` since the homepage redesign). Counts on the new page: 4
merged boxes with the 4 group ids, 4 big `.price` values, 6 category
cards, 6 FAQ questions, all 25 items and all 13 price lines present
(verified via the zero-removal diff, not by eyeballing).

Local verification (2026-12-27, prod server): `npm run build` passes;
`/zh/services` `/en/services` `/es/services` `/vi/services` all 200
with 1 combined section, 0 `id="pricing"`, 0 合作方式 `<h2>`; homepage
`/zh` `/en` 200 with the merged 服務與作品 section intact and no
pricing block; `/zh/articles`, product detail page, `/admin/login` 200;
unauthenticated `/admin/database` and `/admin/users` 307.

Push + live verification (2026-12-27, Kuo 16:39 CST): commit `6d97e5e3`
(4 files, main; approval granted first time). Live (Workers auto-deploy,
~3 min after push): /zh/services 200 (2.39s first request — cold-isolate
cost on a fresh deploy, new buildId empties the cache, not a regression),
/en/services, /es/services, /vi/services all 200, /zh homepage 200.
Confirmed live via fresh curl (the text-fetch cache still served the old
page at first): rendered-text diff against the pre-change baseline shows
ZERO lines removed on both /zh/services and /en/services — only the two
new toggle-hint lines added; 4 merged boxes with the 4 group ids, 4 big
`.price` values, 6 category cards, 6 FAQ questions, 0 `id="pricing"`,
0 合作方式 / Working With Us `<h2>`; homepage untouched.
