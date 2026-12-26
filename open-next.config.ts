import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import d1IncrementalCache from "./lib/cache/d1-incremental-cache";
import { withRegionalCache } from "@opennextjs/cloudflare/overrides/incremental-cache/regional-cache";
import d1NextTagCache from "@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache";

// Front pages are cached (ISR, on-demand revalidation only — see the
// `revalidate = false` exports on the front routes and the revalidatePath
// calls in lib/admin-actions.ts):
// - Incremental cache: D1, same database as the content (`next_cache`
//   table, lib/cache/d1-incremental-cache.ts). No R2 bucket is needed and
//   D1 is strongly consistent, so an admin edit applies immediately.
// - Regional cache: the D1 cache is wrapped in the adapter's
//   `withRegionalCache` (Cache API, named cache `incremental-cache`,
//   per data centre), so repeat reads are served from the edge cache
//   instead of D1. No new Cloudflare resource is needed.
// - Tag cache: D1 (`NEXT_TAG_CACHE_D1` binding, same database,
//   `revalidations` table — created by `opennextjs-cloudflare deploy`).
// - No queue: only on-demand revalidation is used; a queue is only
//   needed for time-based revalidation.
// - No cache purge: there is no custom-domain zone for the stock
//   API purge (it needs CACHE_PURGE_ZONE_ID + CACHE_PURGE_API_TOKEN),
//   and none is needed. Freshness is enforced by the D1 tag cache:
//   `enableCacheInterception` serves a cached page only after checking
//   the tag cache, and an admin edit (`revalidatePath`) marks the entry
//   revalidated there, so the next request re-renders instead of serving
//   the old page. `withRegionalCache` is left on its safe defaults
//   (tag cache is NOT bypassed on hits), so a revalidation in one
//   data centre is visible in every other one.
//
// Edge-cache proof signal: intercepted responses carry
// `x-opennext-cache: HIT` (served from the edge cache), `STALE`
// (served stale while revalidating in the background), or no header /
// `MISS` when the page was rendered fresh. Admin (`/admin/*`) and API
// (`/api/*`) routes are dynamic and never intercepted.
export default defineCloudflareConfig({
  incrementalCache: withRegionalCache(d1IncrementalCache, { mode: "long-lived" }),
  tagCache: d1NextTagCache,
  enableCacheInterception: true,
});
