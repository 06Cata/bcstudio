// Cloudflare Workers entry. Env bindings (DB = D1, secrets) come from wrangler.toml / dashboard.
// v2.5: the app is created ONCE per isolate. makeApp() used to be called
// inside fetch() on every request, which reset the module-level
// `schemaReady` flag and re-ran ensureSchema + seed (~50 sequential D1
// statements) on every single request — that was the ~10s TTFB. Env
// bindings are stable for the lifetime of a deployment, so capturing the
// first request's env is safe.
import { makeApp } from "./app.js";
let app = null;
export default {
  fetch: (request, env, ctx) => {
    if (!app) app = makeApp(env);
    return app.fetch(request, env, ctx);
  },
};
