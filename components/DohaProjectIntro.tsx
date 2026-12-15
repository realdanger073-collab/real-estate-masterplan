import { companyOffice } from "@/lib/company-identity";
import { PublicHero } from "./PublicHero";
import { getProjectHeroImages } from "@/lib/project-imagery";

export function DohaProjectIntro({ locale, name, location, description }: { locale: "ar" | "en"; name: string; location?: string; description?: string }) {
  const ar = locale === "ar";
  return <>
    <PublicHero images={getProjectHeroImages("doha-hills")} title={name} lead={location}>
      <a href="#project-plan" className="awaed-button awaed-button-gold">{ar ? "استكشف المخطط" : "Explore the plan"}</a>
      <a href="#contact" className="awaed-button awaed-button-glass">{ar ? "سجّل اهتمامك" : "Register your interest"}</a>
      <a href={companyOffice.mapUrl} target="_blank" rel="noopener noreferrer" className="awaed-button awaed-button-glass">{ar ? "موقع المخطط والاتجاهات" : "Location and directions"}</a>
    </PublicHero>
  </>;
}

export function DohaProjectOverview({locale,name,location,description}:{locale:"ar"|"en";name:string;location?:string;description?:string}) {
  const ar=locale==="ar";
  return <section id="overview" className="lab-project-overview"><div><p className="lab-page-kicker"><span/>{ar?"عن المشروع":"ABOUT THE PROJECT"}</p><h2>{name}</h2></div><p className="lab-overview-text whitespace-pre-line">{description||location}<br/><strong>{ar ? "نظام البناء: ٤ أدوار وملحق، و٦ أدوار وملحق للقطع المحددة على الواجهة" : "Building system: 4 floors and an annex, or 6 floors and an annex for designated frontage plots"}</strong></p></section>;
}
