import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import d1IncrementalCache from "./lib/cache/d1-incremental-cache";
import d1NextTagCache from "@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache";

// Front pages are cached (ISR, on-demand revalidation only — see the
// `revalidate = false` exports on the front routes and the revalidatePath
// calls in lib/admin-actions.ts):
// - Incremental cache: D1, same database as the content (`next_cache`
//   table, lib/cache/d1-incremental-cache.ts). No R2 bucket is needed and
//   D1 is strongly consistent, so an admin edit applies immediately.
// - Tag cache: D1 (`NEXT_TAG_CACHE_D1` binding, same database,
//   `revalidations` table — created by `opennextjs-cloudflare deploy`).
// - No queue: only on-demand revalidation is used; a queue is only
//   needed for time-based revalidation.
// - No cache interception / purge: there is no custom-domain zone for
//   purge, and interception without purge could serve stale pages after
//   an admin edit.
export default defineCloudflareConfig({
  incrementalCache: d1IncrementalCache,
  tagCache: d1NextTagCache,
});
