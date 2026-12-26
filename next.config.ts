import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
    ],
  },
};

export default nextConfig;

// OpenNext Cloudflare dev bindings (D1 + Workers AI in `next dev`).
// See https://opennext.js.org/cloudflare — this only runs in dev.
// Guarded: the unguarded call also runs during `next build` (Next sets
// AsyncLocalStorage there), where it tries to start a wrangler remote
// session and fails without CLOUDFLARE_API_TOKEN.
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
if (process.env.NODE_ENV === "development") {
  initOpenNextCloudflareForDev();
}
