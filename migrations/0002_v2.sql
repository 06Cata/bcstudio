-- 0002_v2.sql — CORRECTED 2026-12-26 (v2.4). This file was revised in
-- place: no version of it was ever successfully applied to the live D1,
-- so there is no applied-migration record to preserve. Do NOT apply any
-- earlier version; run THIS file, verbatim, and nothing else.
--
-- Live D1 schema (verbatim from D1 console PRAGMA, 2026-12-26 21:09 CST):
-- - articles, 25 columns: id, slug TEXT NOT NULL, lang, title, excerpt,
--   body, hero_image_url, hero_image_alt, published_at NULL, sort_order,
--   created_at, updated_at, status TEXT NOT NULL DEFAULT 'published',
--   content, meta_title, meta_description, keywords_short, keywords_long,
--   og_title, og_description, og_image, canonical_url, noindex,
--   cover_image, cover_alt. Indexes: uq_articles_slug_lang (unique),
--   idx_articles_lang_published, sqlite_autoindex_articles_1 (unique,
--   from the single-column slug UNIQUE — the blocker). 3 rows, all zh,
--   status published.
-- - products, 28 columns: id, slug TEXT NOT NULL, lang, name TEXT NOT
--   NULL, description, image_url, image_alt, price_cents NULL, currency
--   TEXT NOT NULL DEFAULT 'TWD', sort_order, created_at, updated_at,
--   status TEXT NOT NULL DEFAULT 'published', content, excerpt,
--   price_label, contact_label, meta_title, meta_description,
--   keywords_short, keywords_long, og_title, og_description, og_image,
--   canonical_url, noindex, cover_image, cover_alt. NO title, NO body,
--   NO hero_image_url, NO hero_image_alt, NO published_at. Indexes:
--   uq_products_slug_lang (unique), idx_products_lang_sort,
--   sqlite_autoindex_products_1 (unique, from single-column slug UNIQUE).
--   3 rows, all zh, status published.
-- - pages, 18 columns: id, slug, lang, title, content, excerpt, status
--   DEFAULT 'draft', parent_slug, sort_order, meta_title,
--   meta_description, keywords_short, keywords_long, noindex, cover_image,
--   cover_alt, created_at, updated_at.
-- - settings, 2 columns: key TEXT pk, value. inquiries, 13 columns: id,
--   name, company, email, phone, line, services, budget, timeline,
--   message, attachment_name, status DEFAULT 'new', created_at.
--
-- Why v2.3 failed (commit 523d6330, correctly refused by the browser,
-- nothing changed on live): its articles section was right, but its
-- products section assumed products had title/body/hero_image_url/
-- hero_image_alt/published_at and would have failed on COALESCE(title,'')
-- and silently dropped name/description/image_url/image_alt/price_cents/
-- currency. v2.3's assumption — products carry the same five live-only
-- columns as articles — was wrong; the two tables were hand-built
-- differently.
--
-- Products: what the app actually reads (verified in repo code
-- 2026-12-26: src/store.js FIELDS/PRODUCT_FIELDS, src/seed.js
-- seedProducts, src/views.js homePage/listPage/detailPage, src/app.js
-- admin save, src/seo.js jsonLdProduct). The app uses ONLY title,
-- content, excerpt, price_label, contact_label, cover_image, cover_alt
-- (+ SEO fields, status, slug, lang) for a product. It NEVER reads name,
-- description, image_url, image_alt, price_cents, currency, body,
-- hero_image_url, hero_image_alt or published_at. Consequence on live
-- today: a product row has no title column, so the front renders an
-- empty title (store.row() fills missing fields with "") even though
-- the row exists and is published. The migration therefore:
--   * preserves EVERY live products column (name, description, image_url,
--     image_alt, price_cents, currency, sort_order, plus all shared
--     columns) — nothing live is dropped;
--   * adds the columns the app needs, populated from the live
--     equivalents: title <- name, body <- description,
--     hero_image_url <- image_url, hero_image_alt <- image_alt;
--   * also fills content from description and cover_image/cover_alt
--     from image_url/image_alt, but ONLY where those are currently
--     empty — a real live content/cover value is never overwritten
--     (views render item.content and item.cover_alt; the seed's content
--     is the long markdown body, which is what live `description` holds
--     in the live schema);
--   * does NOT add published_at to products: live does not have it and
--     the app never reads it.
-- The same mapping rule is NOT applied in reverse: no live column is
-- derived from a repo column that live lacks.
--
-- How the rebuild works (both tables): rename-swap, never DROP-first.
-- The old table is renamed to *_old, the new table (UNIQUE(slug, lang),
-- slug NOT unique on its own) is renamed in, *_old is dropped last —
-- data is always in at least one table. The single-column slug UNIQUE
-- cannot be removed any other way: DROP INDEX on its auto-index fails
-- in SQLite ("index associated with UNIQUE or PRIMARY KEY constraint
-- cannot be dropped"), so the rebuild is required. That UNIQUE is the
-- root cause of the en/es/vi 404s: the same slug cannot exist in two
-- languages while it holds.
--
-- The INSERT ... SELECT in each rebuild copies ONLY columns that exist
-- in BOTH the live table and the repo table (migrations/0001_init.sql),
-- so it cannot fail with "no such column" on either. Columns that exist
-- on only one side are filled afterwards by UPDATEs from the *_old
-- table. Those UPDATEs use correlated subqueries, e.g.
--   UPDATE products SET name = COALESCE((SELECT name FROM products_old
--   WHERE products_old.id = products.id), '');
-- On the live DB the column exists in *_old and the real value is
-- copied. On a fresh 0001 DB (or a re-run, where *_old already has the
-- new shape) the column is missing from *_old, so SQLite resolves the
-- name to the just-added column on the new table and copies the default
-- back onto itself — a harmless no-op. The title mapping uses the same
-- trick twice: title <- old title if the old table had one (fresh DB,
-- re-run), else old name (live DB). Verified 2026-12-26 on both a
-- live-like DB and a fresh 0001 DB (see BUILD_REPORT.md v2.4).
--
-- Two live indexes are NOT recreated: idx_articles_lang_published and
-- idx_products_lang_sort. They belong to the old tables and are dropped
-- with them, and their column lists were not in the verified PRAGMA
-- output, so recreating them would be guessing. No app query depends on
-- them (queries filter lang+status and slug+lang, covered by the
-- uq_*_slug_lang and idx_*_slug_lang indexes below).
--
-- - Safe to re-run after a full success (verified): the rebuild resets
--   each table to the *_new shape, then the ADD COLUMN / UPDATE section
--   runs again against the fresh *_old.
-- - If a run is interrupted between the two RENAMEs of a rebuild, the
--   data is in the *_old table and the copy is in the *_new table —
--   rename one of them back to the plain name and re-run; nothing is
--   deleted until the final DROP.
-- - Never run with a `published` column, never DROP a table except the
--   *_old backup at the end of its own rebuild section. No reference to
--   `published` anywhere in this file.

-- 1. Pages / settings / inquiries — create only if missing.
CREATE TABLE IF NOT EXISTS pages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL,
  lang TEXT NOT NULL DEFAULT 'zh',
  title TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  excerpt TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft',
  parent_slug TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  meta_title TEXT NOT NULL DEFAULT '',
  meta_description TEXT NOT NULL DEFAULT '',
  keywords_short TEXT NOT NULL DEFAULT '',
  keywords_long TEXT NOT NULL DEFAULT '',
  noindex INTEGER NOT NULL DEFAULT 0,
  cover_image TEXT NOT NULL DEFAULT '',
  cover_alt TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(slug, lang)
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS inquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL DEFAULT '',
  company TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  line TEXT NOT NULL DEFAULT '',
  services TEXT NOT NULL DEFAULT '',
  budget TEXT NOT NULL DEFAULT '',
  timeline TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  attachment_name TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 2a. Rebuild articles with UNIQUE(slug, lang).
-- New table keeps the live `status` default ('published'); every other
-- column matches migrations/0001_init.sql. `slug` is NOT unique on its own.
CREATE TABLE IF NOT EXISTS articles_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL,
  lang TEXT NOT NULL DEFAULT 'zh',
  title TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  excerpt TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'published',
  meta_title TEXT NOT NULL DEFAULT '',
  meta_description TEXT NOT NULL DEFAULT '',
  keywords_short TEXT NOT NULL DEFAULT '',
  keywords_long TEXT NOT NULL DEFAULT '',
  og_title TEXT NOT NULL DEFAULT '',
  og_description TEXT NOT NULL DEFAULT '',
  og_image TEXT NOT NULL DEFAULT '',
  canonical_url TEXT NOT NULL DEFAULT '',
  noindex INTEGER NOT NULL DEFAULT 0,
  cover_image TEXT NOT NULL DEFAULT '',
  cover_alt TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(slug, lang)
);
INSERT OR IGNORE INTO articles_new (id, slug, lang, title, content, excerpt, status, meta_title, meta_description, keywords_short, keywords_long, og_title, og_description, og_image, canonical_url, noindex, cover_image, cover_alt, created_at, updated_at)
SELECT id, slug, lang, COALESCE(title, ''), COALESCE(content, ''), COALESCE(excerpt, ''), COALESCE(status, 'published'), COALESCE(meta_title, ''), COALESCE(meta_description, ''), COALESCE(keywords_short, ''), COALESCE(keywords_long, ''), COALESCE(og_title, ''), COALESCE(og_description, ''), COALESCE(og_image, ''), COALESCE(canonical_url, ''), COALESCE(noindex, 0), COALESCE(cover_image, ''), COALESCE(cover_alt, ''), COALESCE(created_at, datetime('now')), COALESCE(updated_at, datetime('now')) FROM articles;
ALTER TABLE articles RENAME TO articles_old;
DROP INDEX IF EXISTS uq_articles_slug_lang;
DROP INDEX IF EXISTS idx_articles_slug_lang;
ALTER TABLE articles_new RENAME TO articles;
CREATE UNIQUE INDEX IF NOT EXISTS uq_articles_slug_lang ON articles(slug, lang);
CREATE INDEX IF NOT EXISTS idx_articles_slug_lang ON articles(slug, lang);

-- 2b. Preserve the live-only articles columns.
-- The rebuilt table does not have these yet, so ADD COLUMN always works
-- here; the UPDATEs copy the values back from the renamed old table.
-- On a fresh 0001 DB the columns are missing from *_old too, so each
-- subquery resolves to the just-added column on the new table and the
-- UPDATE is a harmless no-op (see header).
ALTER TABLE articles ADD COLUMN body TEXT NOT NULL DEFAULT '';
ALTER TABLE articles ADD COLUMN hero_image_url TEXT NOT NULL DEFAULT '';
ALTER TABLE articles ADD COLUMN hero_image_alt TEXT NOT NULL DEFAULT '';
ALTER TABLE articles ADD COLUMN published_at TEXT;
ALTER TABLE articles ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 0;
UPDATE articles SET body = COALESCE((SELECT body FROM articles_old WHERE articles_old.id = articles.id), '');
UPDATE articles SET hero_image_url = COALESCE((SELECT hero_image_url FROM articles_old WHERE articles_old.id = articles.id), '');
UPDATE articles SET hero_image_alt = COALESCE((SELECT hero_image_alt FROM articles_old WHERE articles_old.id = articles.id), '');
UPDATE articles SET published_at = (SELECT published_at FROM articles_old WHERE articles_old.id = articles.id);
UPDATE articles SET sort_order = COALESCE((SELECT sort_order FROM articles_old WHERE articles_old.id = articles.id), 0);
DROP TABLE IF EXISTS articles_old;

-- 3a. Rebuild products with UNIQUE(slug, lang). Same pattern as articles.
-- `status` default is the LIVE default ('published'), not the repo
-- default ('draft'); the app always sets status explicitly, and every
-- live row is published.
-- The copy lists ONLY columns present in both the live 28-column table
-- and the repo table. `title` is deliberately NOT copied here — live
-- products have no title column; it is filled from `name` in 3b. It
-- therefore needs DEFAULT '' here, or the INSERT would violate its
-- NOT NULL constraint and OR IGNORE would silently drop every row.
CREATE TABLE IF NOT EXISTS products_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL,
  lang TEXT NOT NULL DEFAULT 'zh',
  title TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  excerpt TEXT NOT NULL DEFAULT '',
  price_label TEXT NOT NULL DEFAULT '',
  contact_label TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'published',
  meta_title TEXT NOT NULL DEFAULT '',
  meta_description TEXT NOT NULL DEFAULT '',
  keywords_short TEXT NOT NULL DEFAULT '',
  keywords_long TEXT NOT NULL DEFAULT '',
  og_title TEXT NOT NULL DEFAULT '',
  og_description TEXT NOT NULL DEFAULT '',
  og_image TEXT NOT NULL DEFAULT '',
  canonical_url TEXT NOT NULL DEFAULT '',
  noindex INTEGER NOT NULL DEFAULT 0,
  cover_image TEXT NOT NULL DEFAULT '',
  cover_alt TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(slug, lang)
);
INSERT OR IGNORE INTO products_new (id, slug, lang, content, excerpt, price_label, contact_label, status, meta_title, meta_description, keywords_short, keywords_long, og_title, og_description, og_image, canonical_url, noindex, cover_image, cover_alt, created_at, updated_at)
SELECT id, slug, lang, COALESCE(content, ''), COALESCE(excerpt, ''), COALESCE(price_label, ''), COALESCE(contact_label, ''), COALESCE(status, 'published'), COALESCE(meta_title, ''), COALESCE(meta_description, ''), COALESCE(keywords_short, ''), COALESCE(keywords_long, ''), COALESCE(og_title, ''), COALESCE(og_description, ''), COALESCE(og_image, ''), COALESCE(canonical_url, ''), COALESCE(noindex, 0), COALESCE(cover_image, ''), COALESCE(cover_alt, ''), COALESCE(created_at, datetime('now')), COALESCE(updated_at, datetime('now')) FROM products;
ALTER TABLE products RENAME TO products_old;
DROP INDEX IF EXISTS uq_products_slug_lang;
DROP INDEX IF EXISTS idx_products_slug_lang;
ALTER TABLE products_new RENAME TO products;
CREATE UNIQUE INDEX IF NOT EXISTS uq_products_slug_lang ON products(slug, lang);
CREATE INDEX IF NOT EXISTS idx_products_slug_lang ON products(slug, lang);

-- 3b. Preserve every live products column AND add the columns the app
-- needs, mapped from the live equivalents (see header).
-- ADD COLUMNs first: on the live DB these are new columns; on a fresh
-- 0001 DB the live-only ones are new too, and the UPDATE subqueries
-- below resolve a column missing from *_old to the just-added column
-- on the new table (harmless no-op). `title` is already in the rebuilt
-- table (from products_new), so it is NOT added here.
ALTER TABLE products ADD COLUMN name TEXT NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN description TEXT NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN image_url TEXT NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN image_alt TEXT NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN price_cents INTEGER;
ALTER TABLE products ADD COLUMN currency TEXT NOT NULL DEFAULT 'TWD';
ALTER TABLE products ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN body TEXT NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN hero_image_url TEXT NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN hero_image_alt TEXT NOT NULL DEFAULT '';
-- Preserve the live-only values verbatim.
UPDATE products SET name = COALESCE((SELECT name FROM products_old WHERE products_old.id = products.id), '');
UPDATE products SET description = COALESCE((SELECT description FROM products_old WHERE products_old.id = products.id), '');
UPDATE products SET image_url = COALESCE((SELECT image_url FROM products_old WHERE products_old.id = products.id), '');
UPDATE products SET image_alt = COALESCE((SELECT image_alt FROM products_old WHERE products_old.id = products.id), '');
UPDATE products SET price_cents = (SELECT price_cents FROM products_old WHERE products_old.id = products.id);
UPDATE products SET currency = COALESCE((SELECT currency FROM products_old WHERE products_old.id = products.id), 'TWD');
UPDATE products SET sort_order = COALESCE((SELECT sort_order FROM products_old WHERE products_old.id = products.id), 0);
-- Map the app-needed columns from the live equivalents. title takes the
-- old title first when the old table had one (fresh DB, or a re-run
-- after v2.4), otherwise the live name. NULLIF is load-bearing here:
-- when the old table lacks the column, the subquery resolves to the
-- just-added (empty) column on the new table, and COALESCE('' , ...)
-- would stop at '' instead of falling through to the live equivalent.
UPDATE products SET title = COALESCE(NULLIF((SELECT title FROM products_old WHERE products_old.id = products.id), ''), (SELECT name FROM products_old WHERE products_old.id = products.id), '');
UPDATE products SET body = COALESCE(NULLIF((SELECT body FROM products_old WHERE products_old.id = products.id), ''), (SELECT description FROM products_old WHERE products_old.id = products.id), '');
UPDATE products SET hero_image_url = COALESCE(NULLIF((SELECT hero_image_url FROM products_old WHERE products_old.id = products.id), ''), (SELECT image_url FROM products_old WHERE products_old.id = products.id), '');
UPDATE products SET hero_image_alt = COALESCE(NULLIF((SELECT hero_image_alt FROM products_old WHERE products_old.id = products.id), ''), (SELECT image_alt FROM products_old WHERE products_old.id = products.id), '');
-- Fill content / cover only where currently empty; never overwrite a
-- real live value.
UPDATE products SET content = COALESCE(NULLIF(content, ''), (SELECT description FROM products_old WHERE products_old.id = products.id), '');
UPDATE products SET cover_image = COALESCE(NULLIF(cover_image, ''), (SELECT image_url FROM products_old WHERE products_old.id = products.id), '');
UPDATE products SET cover_alt = COALESCE(NULLIF(cover_alt, ''), (SELECT image_alt FROM products_old WHERE products_old.id = products.id), '');
DROP TABLE IF EXISTS products_old;
