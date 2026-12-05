import { PublicHero } from "./PublicHero";
import { getProjectHeroImages } from "@/lib/project-imagery";

export function DohaProjectIntro({ locale, name, location, description }: { locale: "ar" | "en"; name: string; location?: string; description?: string }) {
  const ar = locale === "ar";
  return <>
    <PublicHero images={getProjectHeroImages("doha-hills")} title={name} lead={location}>
      <a href="#project-plan" className="awaed-button awaed-button-gold">{ar ? "استكشف المخطط" : "Explore the plan"}</a>
      <a href="#contact" className="awaed-button awaed-button-glass">{ar ? "سجّل اهتمامك" : "Register your interest"}</a>
    </PublicHero>
    <section className="awaed-shell awaed-section awaed-editorial-intro">{description && <p className="mt-5 max-w-prose whitespace-pre-line leading-8">{description}</p>}</section>
  </>;
}
