import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    const refresh = { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" };
    return [
      {
        source: "/sw.js",
        headers: [
          refresh,
          { key: "Service-Worker-Allowed", value: "/" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
      { source: "/offline-inventory.json", headers: [refresh] },
      { source: "/pagefind/:path*", headers: [{ key: "Cache-Control", value: "no-cache" }] },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
