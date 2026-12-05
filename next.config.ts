import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

import { isIndexingEnabled } from "./lib/website-analytics";
const isIndexable = isIndexingEnabled(process.env.NEXT_PUBLIC_SITE_URL, process.env.AWAED_INDEXING_ENABLED);

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(process.env.AWAED_TEST_DIST_DIR ? { distDir: process.env.AWAED_TEST_DIST_DIR } : {}),
  // Isolated E2E builds use memory cache instead of serializing large vendor modules to disk.
  webpack(config, { dev }) {
    if (dev && process.env.AWAED_TEST_DIST_DIR) config.cache = { type: "memory" };
    return config;
  },
  poweredByHeader: false,
  async redirects() {
    return [
      { source: "/favicon.svg", destination: "/Awaed-logo2.png", permanent: true },
      { source: "/awaed-logo.svg", destination: "/Awaed-logo2.png", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          ...(!isIndexable ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] : []),
        ],
      },
      { source: "/r/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "private, no-store" }] },
      { source: "/invite", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      {
        source: "/admin/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          // Same-origin form submissions need an Origin header for Next.js Server Actions.
          { key: "Referrer-Policy", value: "same-origin" },
        ],
      },
    ];
  },
};

initOpenNextCloudflareForDev();

export default nextConfig;
