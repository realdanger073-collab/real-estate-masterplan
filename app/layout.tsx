import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { isIndexingEnabled } from "@/lib/website-analytics";
import { Alexandria } from "next/font/google";
import "./globals.css";
import { WebsiteAnalytics } from "@/components/WebsiteAnalytics";
import { CampaignAnalytics } from "@/components/CampaignAnalytics";
import { marketingEnabled } from "@/lib/marketing-server";

const plex = Alexandria({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "عوايد العقارية | Awaed Real Estate", template: "%s | عوايد العقارية" },
  description: "منصة عوايد العقارية",
  robots: { index: isIndexingEnabled(process.env.NEXT_PUBLIC_SITE_URL, process.env.AWAED_INDEXING_ENABLED), follow: isIndexingEnabled(process.env.NEXT_PUBLIC_SITE_URL, process.env.AWAED_INDEXING_ENABLED) },
  icons: { apple: "/awaed-icon-192.png", icon: { url: "/awaed-logo.webp", type: "image/webp" } },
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
      <body className="min-h-screen antialiased">{children}<Suspense fallback={null}><WebsiteAnalytics enabled={process.env.AWAED_GA4_ENABLED === "1"} /></Suspense><CampaignAnalytics enabled={marketingEnabled()} /></body>
    </html>
  );
}
