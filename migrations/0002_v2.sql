-- 0002_v2.sql — CORRECTED 2026-12-26 (v2.3). This file was revised in
-- place: the first version was never successfully applied to the live D1,
-- so there is no applied-migration record to preserve. Do NOT apply the
-- original version; run THIS file, verbatim, and nothing else.
--
-- Why it was revised (live D1 verified by D1 console 2026-12-26 20:54):
-- - The first version assumed tables built by migrations/0001_init.sql.
--   The live D1 was hand-built in the console during the v1 deploy, so it
--   differs: live `articles` has 25 columns, including live-only columns
--   `body`, `hero_image_url`, `hero_image_alt`, `published_at`,
--   `sort_order`, and `slug TEXT NOT NULL UNIQUE` (single-column unique),
--   with `status TEXT DEFAULT 'published'`. Live `pages` has `status` and
--   `content` and NO `published`/`body` columns. Live `settings` is just
--   key/value.
-- - The first version's rebuild copied only the repo columns, which would
--   have silently dropped the live-only columns. It also contained no
--   `published` column anywhere — the error quoted from the failed run
--   ("no such column: published ... CREATE INDEX idx_pages_published ON
--   pages(published)") is NOT a statement in this file in any version, so
--   run this file verbatim and do NOT append extra CREATE INDEX
--   statements of your own.
-- - The single-column `slug` UNIQUE is the root cause of the en/es/vi
--   404s: the same slug cannot exist in two languages while it holds.
--   SQLite cannot DROP the auto-index behind a UNIQUE constraint (tested
--   2026-12-26: "index associated with UNIQUE or PRIMARY KEY constraint
--   cannot be dropped"), so the only fix is the rebuild below.
--
-- What this file does, in order:
--  1. CREATE pages / settings / inquiries ONLY if missing. Existing
--     tables are left exactly as they are (their data is kept; the app's
--     ensureSchema() adds any missing columns at runtime).
--  2. Rebuild articles and products with UNIQUE(slug, lang) instead of
--     UNIQUE(slug), copying every row. The copy lists only the repo
--     columns, so it works on the live DB and on a fresh 0001 DB alike.
--  3. Preserve the live-only columns (`body`, `hero_image_url`,
--     `hero_image_alt`, `published_at`, `sort_order`) by adding them to
--     the rebuilt table and copying values back from the renamed old
--     table. On a fresh database built from 0001 there is nothing to
--     preserve, and the section is a harmless no-op there: the ADD
--     COLUMNs add the columns, and each UPDATE's subquery resolves the
--     missing old-table column to the just-added column on the new
--     table, so it copies the default back onto itself. Verified
--     2026-12-26: the whole file runs clean on a fresh 0001 database
--     as well as on a simulated live database. On the live DB the whole
--     file must run clean.
-- - Safe to re-run after a full success. If a run is interrupted between
--   the two RENAMEs of a rebuild, the data is in the *_old table and the
--   copy is in the *_new table — rename one of them back to the plain
--   name and re-run; nothing is deleted until the final DROP.
-- - Never run with a `published` column, never DROP a table except the
--   *_old backup at the end of its own rebuild section.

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

-- 2b. Preserve the live-only articles columns (LIVE DB ONLY — see header).
-- The rebuilt table does not have these yet, so ADD COLUMN always works
-- here; the UPDATEs copy the values back from the renamed old table.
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
-- `status` default follows migrations/0001_init.sql ('draft'); the live
-- products default was not verified, and the app always sets status
-- explicitly, so the default is immaterial.
CREATE TABLE IF NOT EXISTS products_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL,
  lang TEXT NOT NULL DEFAULT 'zh',
  title TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  excerpt TEXT NOT NULL DEFAULT '',
  price_label TEXT NOT NULL DEFAULT '',
  contact_label TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft',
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
INSERT OR IGNORE INTO products_new (id, slug, lang, title, content, excerpt, price_label, contact_label, status, meta_title, meta_description, keywords_short, keywords_long, og_title, og_description, og_image, canonical_url, noindex, cover_image, cover_alt, created_at, updated_at)
SELECT id, slug, lang, COALESCE(title, ''), COALESCE(content, ''), COALESCE(excerpt, ''), COALESCE(price_label, ''), COALESCE(contact_label, ''), COALESCE(status, 'draft'), COALESCE(meta_title, ''), COALESCE(meta_description, ''), COALESCE(keywords_short, ''), COALESCE(keywords_long, ''), COALESCE(og_title, ''), COALESCE(og_description, ''), COALESCE(og_image, ''), COALESCE(canonical_url, ''), COALESCE(noindex, 0), COALESCE(cover_image, ''), COALESCE(cover_alt, ''), COALESCE(created_at, datetime('now')), COALESCE(updated_at, datetime('now')) FROM products;
ALTER TABLE products RENAME TO products_old;
DROP INDEX IF EXISTS uq_products_slug_lang;
DROP INDEX IF EXISTS idx_products_slug_lang;
ALTER TABLE products_new RENAME TO products;
CREATE UNIQUE INDEX IF NOT EXISTS uq_products_slug_lang ON products(slug, lang);
CREATE INDEX IF NOT EXISTS idx_products_slug_lang ON products(slug, lang);

-- 3b. Preserve the live-only products columns (see header step 3).
-- Assumed to be the same five columns as live articles (both tables were
-- hand-built together in the v1 console session). If the live products
-- table does not have one of them, that UPDATE is a harmless no-op (see
-- header) and the rebuild in 3a is unaffected either way. Any further
-- live-only products column not listed here would be lost when
-- products_old is dropped — the D1 console check listed no other
-- products columns, but re-check PRAGMA table_info(products) before
-- running if in doubt.
ALTER TABLE products ADD COLUMN body TEXT NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN hero_image_url TEXT NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN hero_image_alt TEXT NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN published_at TEXT;
ALTER TABLE products ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 0;
UPDATE products SET body = COALESCE((SELECT body FROM products_old WHERE products_old.id = products.id), '');
UPDATE products SET hero_image_url = COALESCE((SELECT hero_image_url FROM products_old WHERE products_old.id = products.id), '');
UPDATE products SET hero_image_alt = COALESCE((SELECT hero_image_alt FROM products_old WHERE products_old.id = products.id), '');
UPDATE products SET published_at = (SELECT published_at FROM products_old WHERE products_old.id = products.id);
UPDATE products SET sort_order = COALESCE((SELECT sort_order FROM products_old WHERE products_old.id = products.id), 0);
DROP TABLE IF EXISTS products_old;
