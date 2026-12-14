import { Suspense } from "react";
import { headers } from "next/headers";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./design-lab-interiors.css";
import "./public-responsive.css";
import { WebsiteAnalytics } from "@/components/WebsiteAnalytics";
import { isPreviewQaBuild } from "@/lib/preview-analytics-qa";
import { MarketingContactTracker } from "@/components/MarketingContactTracker";
import { campaignPreviewEnabled } from "@/lib/marketing-server";
import { isIndexingEnabled } from "@/lib/website-analytics";

const plex = localFont({
  src: [{ path: "./fonts/Alexandria-Variable.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-plex",
  display: "swap",
  preload: false,
  declarations: [{
    prop: "unicode-range",
    value: "U+0100-05FF, U+0900-1FFF, U+2070-209F, U+20D0-218F, U+2200-10FFFF",
  }],
});

export const metadata: Metadata = {
  other: { "domain-verification": "2d7161440ac38b230de377049a918218bab145757295d7b2223e88b6183cd8c0" },
  title: { default: "عوايد العقارية | Awaed Real Estate", template: "%s | عوايد العقارية" },
  description: "منصة عوايد العقارية",
  ...(!isIndexingEnabled(process.env.NEXT_PUBLIC_SITE_URL, process.env.AWAED_INDEXING_ENABLED) ? { robots: { index: false, follow: false } } : {}),
  icons: { apple: "/awaed-icon-192.png", icon: { url: "/awaed-icon-192.png", type: "image/png", sizes: "192x192" } },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#042A46",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = (await headers()).get("x-awaed-locale") === "en" ? "en" : "ar";
  return (
    <html lang={locale} dir={locale === "en" ? "ltr" : "rtl"} className={plex.variable}>
      <body className="min-h-screen antialiased">{children}<Suspense fallback={null}><MarketingContactTracker enabled={campaignPreviewEnabled()} /></Suspense><Suspense fallback={null}><WebsiteAnalytics enabled={process.env.AWAED_GA4_ENABLED === "1"} previewEnabled={isPreviewQaBuild(process.env.NEXT_PUBLIC_SITE_URL,process.env.AWAED_PREVIEW_GTM_QA)} /></Suspense></body>
    </html>
  );
}
