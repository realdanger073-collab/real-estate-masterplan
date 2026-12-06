import { companyIdentity } from "@/lib/company-identity";
import { PublicHero } from "./PublicHero";
import { getProjectHeroImages } from "@/lib/project-imagery";
import Link from "next/link";
import type { Locale } from "@/lib/i18n";

export default function LuxuryHero({ locale, primary, secondary }: { locale: Locale; primary: string; secondary: string }) {
  const ar = locale === "ar";
  return <section aria-label={ar ? "عرض المشروع" : "Project showcase"} className="awaed-home-hero">
    <PublicHero cornerActions images={getProjectHeroImages("doha-hills")} title={ar ? "عوايد العقارية" : "Awaed Real Estate"} lead={companyIdentity[locale].slogan} controls={<h2 className="text-lg font-semibold">{ar ? "الدوحة هيلز" : "Doha Hills"}</h2>}>
      <Link href={`/${locale}/masterplan`} className="awaed-button awaed-button-gold">{primary}<span aria-hidden="true">{ar ? "←" : "→"}</span></Link>
      <Link href={`/${locale}#contact`} className="awaed-button awaed-button-glass">{secondary}</Link>
    </PublicHero>
  </section>;
}
