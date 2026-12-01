import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const isPreview = process.env.NEXT_PUBLIC_SITE_URL === "https://awaed-real-estate-luxury-preview.realdanger073.workers.dev";

const nextConfig: NextConfig = {
  reactStrictMode: true,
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
