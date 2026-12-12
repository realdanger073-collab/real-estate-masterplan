import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InstallableSite } from "@/components/InstallableSite";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ScrollReveal } from "@/components/ScrollReveal";
import { getDictionary } from "@/lib/dictionaries";
import { dirOf, isLocale, locales } from "@/lib/i18n";
import { getSiteUrl } from "@/lib/site-url";
import { isIndexingEnabled } from "@/lib/website-analytics";

// Public pages stream the current site profile from the Supabase SSR client per request.
export const dynamic = "force-dynamic";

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
  const index = isIndexingEnabled(process.env.NEXT_PUBLIC_SITE_URL, process.env.AWAED_INDEXING_ENABLED);
  const canonicalPath = `/${locale}`;
  const languages = { ar: "/ar", en: "/en" };
  const brandName = locale === "ar" ? "عوايد العقارية" : "Awaed Real Estate";
  return {
    metadataBase: new URL(getSiteUrl()),
    title: { default: meta.title, template: `%s | ${brandName}` },
    description: meta.description,
    alternates: {
      canonical: canonicalPath,
      languages: { ar: languages.ar, en: languages.en, "x-default": "/ar" },
    },
    openGraph: {
      type: "website",
      siteName: brandName,
      title: meta.title,
      description: meta.description,
      locale: locale === "ar" ? "ar_SA" : "en_US",
      alternateLocale: locale === "ar" ? ["en_US"] : ["ar_SA"],
      url: canonicalPath,
    },
    twitter: { card: "summary", title: meta.title, description: meta.description },
    robots: { index, follow: index },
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
    <div lang={locale} dir={dirOf(locale)} className="awaed-public min-h-screen">
      <a href="#main-content" className="sr-only !fixed !m-0 left-4 top-4 z-50 rounded-lg bg-white px-4 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        {locale === "ar" ? "تجاوز إلى المحتوى" : "Skip to content"}
      </a>
      <InstallableSite />
      <Header locale={locale} dict={dict} />
      <ScrollReveal />
      {children}
      <Footer dict={dict} locale={locale} />
    </div>
  );
}
