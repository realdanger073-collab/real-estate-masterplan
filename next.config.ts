import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import { isIndexingEnabled } from "./lib/website-analytics";
import { previewPixelOrigin, previewPixelCspPaths, previewPixelCsp } from "./lib/preview-pixel-csp";

const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL?.trim();
// Full resource CSP and HSTS apply on every HTTPS origin (Preview, awaedreal.sa, www.awaedreal.sa, CI HTTPS smoke);
// HTTP loopback dev/test servers still enforce framing, plugin, base-uri and form-action protections without blocking loopback fixtures.
const isHttpsSite = siteOrigin?.startsWith("https://") ?? false;
const index = isIndexingEnabled(process.env.NEXT_PUBLIC_SITE_URL, process.env.AWAED_INDEXING_ENABLED);
// Only the production pixel's configuration script, never the full tracking origin.
const snapConfigScript = "https://tr.snapchat.com/config/sa/fc293884-3598-417c-87ab-9adeb18fc337.js";
function publicPixelPolicy(policy: string) {
  const gtm = "https://www.googletagmanager.com";
  return policy.replace(gtm+";", [gtm, "https://sc-static.net", "https://analytics.tiktok.com", snapConfigScript].join(" ")+";");
}
const baselineCsp = "object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'";
const httpsEnforcedCsp = "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self' https: wss:; media-src 'self' https: blob:; worker-src 'self' blob:; frame-src 'self' https:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'; upgrade-insecure-requests";
const httpsReportOnlyCsp = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval' https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self' https: wss:; media-src 'self' https: blob:; worker-src 'self' blob:; frame-src 'self' https:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'";

const nextConfig: NextConfig = {
  // Build-time QA switch; the test container still requires the exact preview
  // origin and an explicit browser-session opt-in.
  env: {
    AWAED_PREVIEW_GTM_QA: siteOrigin === previewPixelOrigin && process.env.AWAED_PREVIEW_GTM_QA === "1" ? "1" : "0",
    AWAED_PREVIEW_QA_HARNESS: siteOrigin === previewPixelOrigin && process.env.AWAED_PREVIEW_GTM_QA === "1" && process.env.AWAED_PREVIEW_PIXEL_CSP === "1" ? "1" : "0",
  },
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
      { source: "/favicon.svg", destination: "/awaed-icon-192.png", permanent: true },
      { source: "/favicon.ico", destination: "/awaed-icon-192.png", permanent: true },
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
          { key: "Content-Security-Policy", value: isHttpsSite ? httpsEnforcedCsp : baselineCsp },
          ...(isHttpsSite ? [
            { key: "Content-Security-Policy-Report-Only", value: httpsReportOnlyCsp },
            { key: "Strict-Transport-Security", value: "max-age=86400; includeSubDomains" },
          ] : []),
        ],
      },
      ...(siteOrigin === previewPixelOrigin && process.env.AWAED_PREVIEW_PIXEL_CSP === "1" ? previewPixelCspPaths.map(source => ({
        source,
        headers: [
          { key: "Content-Security-Policy", value: previewPixelCsp(httpsEnforcedCsp, siteOrigin, "1", source) },
          { key: "Content-Security-Policy-Report-Only", value: previewPixelCsp(httpsReportOnlyCsp, siteOrigin, "1", source) },
          ...(source === "/api/qa/tracking" ? [{ key: "Referrer-Policy", value: "no-referrer" }] : []),
        ],
      })) : []),
      ...(siteOrigin === "https://awaedreal.sa" ? ["/doha", "/riwa1", "/riwa2", ...["ar","en"].flatMap(lang=>["","/projects","/projects/:project","/upcoming/:project","/stations/:project","/riwa1","/riwa2","/properties","/properties/:id","/masterplan","/about","/services","/offers","/gallery"].map(path=>"/"+lang+path))].map(source=>({
        source,
        headers: [
          {key:"Content-Security-Policy",value: publicPixelPolicy(httpsEnforcedCsp)},
          {key:"Content-Security-Policy-Report-Only",value: publicPixelPolicy(httpsReportOnlyCsp)},
        ],
      })) : []),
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
