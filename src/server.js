// Local dev server (Node). Loads .env if present, serves the same Hono app
// that Cloudflare Workers runs (see src/worker.js). File hooks persist the
// local JSON store to data/db.json and uploads to public/uploads/.
import { readFileSync, existsSync } from "node:fs";
import { promises as fs } from "node:fs";
import path from "node:path";
import { serve } from "@hono/node-server";
import { makeApp } from "./app.js";
if (existsSync(".env")) for (const line of readFileSync(".env", "utf8").split("\n")) { const m = line.match(/^\s*([A-Z_]+)=(.*)\s*$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim(); }
const dbPath = path.join(process.cwd(), "data", "db.json");
const hooks = {
  store: {
    readFile: async () => { await fs.mkdir(path.dirname(dbPath), { recursive: true }); return fs.readFile(dbPath, "utf8"); },
    writeFile: async (s) => { await fs.mkdir(path.dirname(dbPath), { recursive: true }); return fs.writeFile(dbPath, s); }
  },
  saveUpload: async (name, buf) => { const dir = path.join(process.cwd(), "public", "uploads"); await fs.mkdir(dir, { recursive: true }); await fs.writeFile(path.join(dir, name), buf); },
  readUpload: async (file) => { try { return await fs.readFile(path.join(process.cwd(), "public", "uploads", path.basename(file))); } catch { return null; } }
};
const port = Number(process.env.PORT || 8787);
serve({ fetch: makeApp(process.env, hooks).fetch, port });
console.log(`Studio website running at http://localhost:${port}/zh  (admin: http://localhost:${port}/admin)`);
