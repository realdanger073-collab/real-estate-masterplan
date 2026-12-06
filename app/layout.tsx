import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import "./alexandria.css";
import "./globals.css";
import { WebsiteAnalytics } from "@/components/WebsiteAnalytics";

export const metadata: Metadata = {
  title: { default: "عوايد العقارية | Awaed Real Estate", template: "%s | عوايد العقارية" },
  description: "منصة عوايد العقارية",
  ...(process.env.NEXT_PUBLIC_SITE_URL?.trim() === "https://awaed-real-estate-preview.realdanger073.workers.dev" ? { robots: { index: false, follow: false } } : {}),
  icons: { apple: "/awaed-icon-192.png", icon: { url: "/awaed-logo.webp", type: "image/webp" } },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#042A46",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await connection();
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preload" href="/fonts/alexandria-arabic.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/alexandria-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen antialiased">{children}<WebsiteAnalytics /></body>
    </html>
  );
}
