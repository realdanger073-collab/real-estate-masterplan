import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { HeroPhoto, type HeroImage } from "@/components/PublicHero";

export function LabPageHeading({locale,title,lead,eyebrow,image,children}: {locale:Locale;title:string;lead?:string;eyebrow?:string;image?:HeroImage;children?:React.ReactNode}) {
 const ar=locale==="ar";
 return <section className={`lab-page-heading${image?" lab-page-heading--image":""}`}>
  <div className="lab-page-heading-copy">
   <Link href={`/${locale}`} className="lab-breadcrumb">{ar?"الرئيسية":"Home"} <span aria-hidden="true">{ar?"‹":"›"}</span></Link>
   <p className="lab-page-kicker"><span/>{eyebrow??(ar?"عوايد العقارية":"AWAED REAL ESTATE")}</p>
   <h1>{title}</h1>{lead&&<p className="lab-page-lead">{lead}</p>}{children&&<div className="lab-heading-actions">{children}</div>}
  </div>
  {image&&<div className="lab-page-heading-image"><HeroPhoto image={image} priority sizes="(min-width: 800px) 45vw, 100vw"/><small>{ar?"تصوّر مستقبلي":"Future concept"}</small></div>}
 </section>;
}

export function LabSectionHeading({eyebrow,title,lead}: {eyebrow?:string;title:string;lead?:string}) {
 return <div className="lab-section-heading">{eyebrow&&<p className="lab-page-kicker"><span/>{eyebrow}</p>}<h2>{title}</h2>{lead&&<p>{lead}</p>}</div>
}
