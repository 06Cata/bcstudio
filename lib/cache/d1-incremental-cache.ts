// D1-backed incremental cache for OpenNext (ISR / on-demand revalidation).
//
// Why D1 instead of the documented R2 setup: this site already has a D1
// database and no R2 bucket exists — creating one would be a new
// Cloudflare resource, and a deploy referencing a missing bucket fails.
// D1 is strongly consistent (a revalidation applies immediately), and the
// free-tier limits fit this site: 2 MB max row (cached pages here are
// ~80 KB of HTML; the JSON-inflated RSC payload stays well under), and
// only a few dozen pages are cached.
//
// Behaviour mirrors @opennextjs/cloudflare's R2 incremental cache:
// entries are stored as JSON text (the same round-trip as R2, including
// Buffer values, which OpenNext revives above this class), keyed by a
// sha256 of buildId + cache type + Next.js cache key, so every deploy
// starts with an empty effective cache.
//
// The `next_cache` table is created by the app's own DDL (lib/db.ts).
// If the table or the DB binding is missing, get() returns null (a miss)
// and set()/delete() are ignored — the page simply renders dynamically.
import { createHash } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { error } from "@opennextjs/aws/adapters/logger.js";
import { IgnorableError } from "@opennextjs/aws/utils/error.js";

export const NAME = "cf-d1-incremental-cache";
const FALLBACK_BUILD_ID = "no-build-id";

type D1Stmt = {
  bind(...v: any[]): D1Stmt;
  all(): Promise<{ results?: any[] }>;
  first(): Promise<any>;
  run(): Promise<any>;
};
type D1 = { prepare(sql: string): D1Stmt };

function getBuildId(): string {
  return process.env.OPEN_NEXT_BUILD_ID || FALLBACK_BUILD_ID;
}

function storageKey(key: string, cacheType?: string): string {
  return createHash("sha256")
    .update(`${getBuildId()}|${cacheType ?? "cache"}|${key}`, "utf-8")
    .digest("hex");
}

class D1IncrementalCache {
  name = NAME;

  private db(): D1 {
    const env: any = getCloudflareContext().env;
    const db = env?.DB as D1 | undefined;
    if (!db) throw new IgnorableError("No D1 database");
    return db;
  }

  async get(key: string, cacheType?: string) {
    const db = this.db();
    try {
      const row = await db
        .prepare(`SELECT value, updated_at FROM next_cache WHERE cache_key = ?`)
        .bind(storageKey(key, cacheType))
        .first();
      if (!row) return null;
      return { value: JSON.parse(row.value), lastModified: Number(row.updated_at) };
    } catch {
      // Table missing (fresh DB, setup not run yet) or any read error:
      // treat as a cache miss and render dynamically.
      return null;
    }
  }

  async set(key: string, value: any, cacheType?: string) {
    const db = this.db();
    try {
      // Bound parameter, not inline SQL: the value can be large (up to the
      // 2 MB D1 row limit) without hitting the 100 KB SQL-statement cap.
      await db
        .prepare(
          `INSERT INTO next_cache (cache_key, value, updated_at) VALUES (?, ?, ?) ` +
            `ON CONFLICT(cache_key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
        )
        .bind(storageKey(key, cacheType), JSON.stringify(value), Date.now())
        .run();
    } catch (e) {
      error("Failed to set to cache", e);
    }
  }

  async delete(key: string) {
    const db = this.db();
    try {
      // The same logical key can exist under several cache types; drop them all.
      for (const t of ["cache", "fetch", "composable"]) {
        await db.prepare(`DELETE FROM next_cache WHERE cache_key = ?`).bind(storageKey(key, t)).run();
      }
    } catch (e) {
      error("Failed to delete from cache", e);
    }
  }
}

export default new D1IncrementalCache();
