import type { Locale } from "@/lib/i18n";
import Link from "next/link";
export function ProjectNavigation({locale,target="contact",overview=true,gallery=true,contactLabel}: {locale:Locale;target?:string;overview?:boolean;gallery?:boolean;contactLabel?:string}){
 const ar=locale==="ar";
 return <nav aria-label={ar?"أقسام المشروع":"Project sections"} className="awaed-section-nav lab-project-nav"><div className="lab-project-nav-inner">
 <Link href={`/${locale}/projects`}>{ar?"جميع المشاريع":"All projects"}</Link>
 {overview&&<a href="#overview">{ar?"عن المشروع":"Overview"}</a>}
 <a href="#project-plan">{ar?"المخطط":"Project plan"}</a>
 {gallery&&<a href="#project-gallery">{ar?"الصور":"Gallery"}</a>}
 <a className="lab-nav-contact" href={"#"+target}>{contactLabel??(ar?"رغبة الشراء":"Purchase interest")}</a>
 </div></nav>
}
