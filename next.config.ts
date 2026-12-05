import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const isPreview = process.env.NEXT_PUBLIC_SITE_URL === "https://awaed-real-estate-preview.realdanger073.workers.dev";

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
          // Observe compatibility first; enforcing before a full browser test can break maps and Next.js hydration.
          { key: "Content-Security-Policy-Report-Only", value: "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self' https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data: https:; connect-src 'self' https: wss:; worker-src 'self' blob:; frame-src 'self' https:" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          ...(isPreview ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] : []),
        ],
      },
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
