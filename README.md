# BC Studio — Next.js version

Studio website template in **Next.js (App Router)**, deployable on
Cloudflare Workers + D1 via the OpenNext adapter. Front site + admin,
4 languages (zh/en/es/vi), SEO fields + rule-based AI suggestions,
showcase-only products (no cart).

**Status: built and verified locally, NOT deployed.** The live site is
still the Hono version (`../studio-website/`, GitHub `06Cata/bcstudio`).
Deploying this version is a separate decision — see BUILD_REPORT.md.

## Run locally

```bash
cp .env.example .env   # change ADMIN_PASSWORD and SESSION_SECRET
npm install
npm run dev            # http://localhost:3000/zh
```

Admin login (placeholder, change before real use): `admin` / `change-me-please`

## Deploy to Cloudflare (summary — full steps in BUILD_REPORT.md)

```bash
npx wrangler d1 create studio-db-nextjs   # paste database_id into wrangler.toml
npx wrangler d1 migrations apply studio-db-nextjs --remote
npm run deploy                            # opennextjs-cloudflare build + deploy
```

Set secrets `ADMIN_USER`, `ADMIN_PASSWORD`, `SESSION_SECRET` and
`SITE_URL` in the Cloudflare dashboard. No API key needed for AI
translation — it uses the built-in Workers AI binding.

## Notes

- Images are Unsplash placeholders (labelled 示意圖) — replace with real photos.
- Contact details are empty (聯絡方式待補) until filled in admin Settings.
- Works/cases are 案例待補 — no fake cases.
