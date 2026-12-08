import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { WebsiteAnalytics } from "@/components/WebsiteAnalytics";
import { MarketingContactTracker } from "@/components/MarketingContactTracker";
import { campaignPreviewEnabled } from "@/lib/marketing-server";
import { isIndexingEnabled } from "@/lib/website-analytics";

const plex = localFont({
  src: [{ path: "./fonts/Alexandria-Variable.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={plex.variable}>
      <body className="min-h-screen antialiased">{children}<MarketingContactTracker enabled={campaignPreviewEnabled()} /><Suspense fallback={null}><WebsiteAnalytics enabled={process.env.AWAED_GA4_ENABLED === "1"} /></Suspense></body>
    </html>
  );
}
