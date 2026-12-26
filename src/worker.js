// Cloudflare Workers entry. Env bindings (DB = D1, secrets) come from wrangler.toml / dashboard.
import { makeApp } from "./app.js";
export default { fetch: (request, env, ctx) => makeApp(env).fetch(request, env, ctx) };
