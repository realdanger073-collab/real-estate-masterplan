import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import { isIndexingEnabled } from "./lib/website-analytics";

const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL?.trim();
// Security headers apply to the isolated Preview and the official origin; report-only CSP never blocks.
const isPreview = siteOrigin === "https://awaed-real-estate-preview.realdanger073.workers.dev" || siteOrigin === "https://awaedreal.sa";
const index = isIndexingEnabled(process.env.NEXT_PUBLIC_SITE_URL, process.env.AWAED_INDEXING_ENABLED);
// Stage safe directives in enforcement; evaluate the stricter resource policy in report-only mode first.
const previewCsp = "object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'";
const previewReportCsp = "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self' https:; media-src 'self' https: blob:; worker-src 'self' blob:; frame-src 'self' https:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'";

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
          ...(!index ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] : []),
          ...(isPreview ? [
            { key: "Content-Security-Policy", value: previewCsp },
            { key: "Content-Security-Policy-Report-Only", value: previewReportCsp },
            { key: "Strict-Transport-Security", value: "max-age=86400" },
          ] : []),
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
