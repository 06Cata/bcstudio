-- v2 (2026-12-26): pages / settings / inquiries tables, and rebuild
-- articles/products with UNIQUE(slug, lang).
--
-- NOTE: the deployed Workers service does NOT run migrations on git push.
-- The app also creates the pages/settings/inquiries tables itself on first
-- request (see ensureSchema in src/store.js), so the live site works
-- without this file being applied. Apply it manually when you have
-- wrangler access and want the schema in the migration history:
--   npx wrangler d1 migrations apply studio-db --remote
-- The rebuild below is safe on a database created by 0001 (old or new):
-- it copies every row into a new table, so no content is lost. A live
-- database created by the v1 migration already has the `status` column
-- (added in the D1 console during the v1 deploy), so the copy works there too.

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

-- Rebuild articles with UNIQUE(slug, lang). Safe when the table already
-- has that shape: the copy is a no-op in effect.
CREATE TABLE IF NOT EXISTS articles_v2 (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL,
  lang TEXT NOT NULL DEFAULT 'zh',
  title TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  excerpt TEXT NOT NULL DEFAULT '',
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
INSERT OR IGNORE INTO articles_v2 (id, slug, lang, title, content, excerpt, status, meta_title, meta_description, keywords_short, keywords_long, og_title, og_description, og_image, canonical_url, noindex, cover_image, cover_alt, created_at, updated_at)
SELECT id, slug, lang, title, content, excerpt, status, meta_title, meta_description, keywords_short, keywords_long, og_title, og_description, og_image, canonical_url, noindex, cover_image, cover_alt, created_at, updated_at FROM articles;
DROP TABLE articles;
ALTER TABLE articles_v2 RENAME TO articles;
CREATE UNIQUE INDEX IF NOT EXISTS uq_articles_slug_lang ON articles(slug, lang);

CREATE TABLE IF NOT EXISTS products_v2 (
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
INSERT OR IGNORE INTO products_v2 (id, slug, lang, title, content, excerpt, price_label, contact_label, status, meta_title, meta_description, keywords_short, keywords_long, og_title, og_description, og_image, canonical_url, noindex, cover_image, cover_alt, created_at, updated_at)
SELECT id, slug, lang, title, content, excerpt, price_label, contact_label, status, meta_title, meta_description, keywords_short, keywords_long, og_title, og_description, og_image, canonical_url, noindex, cover_image, cover_alt, created_at, updated_at FROM products;
DROP TABLE products;
ALTER TABLE products_v2 RENAME TO products;
CREATE UNIQUE INDEX IF NOT EXISTS uq_products_slug_lang ON products(slug, lang);
