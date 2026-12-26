// Bundles src/worker.js for Cloudflare Workers (dist/worker.js).
import * as esbuild from "esbuild";
await esbuild.build({ entryPoints: ["src/worker.js"], bundle: true, platform: "neutral", format: "esm", outfile: "dist/worker.js", minify: true, logLevel: "info" });
console.log("build ok: dist/worker.js");
