import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getDictionary } from "@/lib/dictionaries";
import { dirOf, isLocale, locales } from "@/lib/i18n";\nimport { getSiteUrl } from "@/lib/site-url";
import "../globals.css";

// One family covers Arabic and Latin, so both languages share the same voice.
const plex = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex",
  display: "swap",
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { meta } = getDictionary(locale);
  const canonicalPath = `/${locale}`;
  const languages = {
    ar: "/ar",
    en: "/en",
  };
  return {
    metadataBase: new URL(getSiteUrl()),
    icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }] },
    title: { default: meta.title, template: `%s | ${locale === "ar" ? "مخطط وليد" : "Waleed Masterplan"}` },
    description: meta.description,
    alternates: {
      canonical: canonicalPath,
      languages: {
        ar: languages.ar,
        en: languages.en,
        "x-default": "/ar",
      },
    },
    openGraph: {
      type: "website",
      siteName: locale === "ar" ? "مخطط وليد" : "Waleed Masterplan",
      title: meta.title,
      description: meta.description,
      locale: locale === "ar" ? "ar_SA" : "en_US",
      alternateLocale: locale === "ar" ? ["en_US"] : ["ar_SA"],
      url: canonicalPath,
    },
    twitter: {
      card: "summary",
      title: meta.title,
      description: meta.description,
    },
    robots: { index: true, follow: true },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <html lang={locale} dir={dirOf(locale)} className={plex.variable}>
      <body className="min-h-screen antialiased">
        <a href="#main-content" className="sr-only z-50 rounded-lg bg-white px-4 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          {locale === "ar" ? "تجاوز إلى المحتوى" : "Skip to content"}
        </a>
        <Header locale={locale} dict={dict} />
        {children}
        <Footer dict={dict} />
      </body>
    </html>
  );
}
