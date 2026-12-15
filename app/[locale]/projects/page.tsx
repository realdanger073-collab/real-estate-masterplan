import { localeAlternates } from "@/lib/canonical-navigation";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { getPublishedProjects, isBashayerPublic, type ProjectEntry } from "@/lib/projects";
import { isBashayer } from "@/lib/project-visibility";
import { portfolio, portfolioHref } from "@/lib/portfolio";
import { getFutureProjectImage, projectImages } from "@/lib/project-imagery";
import { HeroPhoto } from "@/components/PublicHero";
import { LabPageHeading, LabSectionHeading } from "@/components/design-lab/LabEditorial";

export async function generateMetadata({params}:{params:Promise<{locale:string}>}) {
 const {locale}=await params;if(!isLocale(locale))return {};
 return { title:locale==="ar"?"مشاريع عوايد العقارية":"Awaed real estate projects", alternates:localeAlternates(locale,"/projects") };
}
export default async function ProjectsPage({params}:{params:Promise<{locale:string}>}){
 const {locale}=await params;if(!isLocale(locale))notFound();
 const ar=locale==="ar";const arrow=ar?"←":"→";
 const [{projects,unavailable},showBashayer]=await Promise.all([getPublishedProjects(),isBashayerPublic()]);
 const entries=portfolio.filter(p=>!isBashayer(p.key)||showBashayer);
 const featured=entries[0];const others=entries.slice(1);
 const dynamic=projects.filter(p=>!isBashayer(p.key)&&!portfolio.some(item=>item.key===p.key));
 const coming=dynamic.filter(p=>p.stage!=="past");const past=dynamic.filter(p=>p.stage==="past");
 function extra(project:ProjectEntry){const name=(ar?project.name_ar:project.name_en);const image=getFutureProjectImage(project.key);return <article key={project.key} className="lab-catalog-card"><Link href={`/${locale}/projects/${project.key}`}>{image&&<div className="lab-catalog-image"><HeroPhoto image={image}/><small>{ar?"تصوّر مستقبلي":"Future concept"}</small></div>}<div className="lab-catalog-body"><h3>{name}</h3><p>{(ar?project.location_ar:project.location_en)}</p><span className="lab-catalog-action">{ar?"تفاصيل المشروع":"Project details"} <span>{arrow}</span></span></div></Link></article>}
 return <main id="main-content" tabIndex={-1} className="lab-interior lab-catalog" data-lab-page="projects">
 <LabPageHeading locale={locale} title={ar?"مشاريعنا العقارية":"Our real estate projects"} lead={ar?"اكتشف الفرص العقارية والمشاريع القادمة لدى عوايد.":"Discover Awaed’s real estate opportunities and upcoming projects."}/>
 <section className="lab-interior-shell">
 <LabSectionHeading eyebrow={ar?"محفظة المشاريع":"OUR PORTFOLIO"} title={ar?"المشاريع المميزة":"Featured projects"}/>
 <article className="lab-catalog-feature"><Link href={portfolioHref(locale,featured)} className="lab-catalog-feature-image"><HeroPhoto priority image={projectImages[featured.key]} sizes="(min-width: 800px) 60vw, 100vw"/><small>{ar?"تصوّر مستقبلي":"Future concept"}</small></Link><div className="lab-catalog-feature-copy"><p className="lab-page-kicker"><span/>{ar?"المشروع الأبرز":"FEATURED PROJECT"}</p><h2>{featured.name[locale]}</h2><p>{featured.summary[locale]}</p><Link href={portfolioHref(locale,featured)} className="lab-interior-button">{ar?"استكشف المشروع":"Explore the project"} <span>{arrow}</span></Link></div></article>
 <div className="lab-catalog-grid">{others.map(p=><article key={p.key} className="lab-catalog-card"><Link href={portfolioHref(locale,p)}><div className="lab-catalog-image"><HeroPhoto image={projectImages[p.key]} sizes="(min-width: 800px) 33vw, 100vw"/><small>{ar?"تصوّر مستقبلي":"Future concept"}</small></div><div className="lab-catalog-body"><p className="lab-catalog-status">{p.kind==="upcoming"?(ar?"رغبات الشراء":"Purchase interest"):p.kind==="lease"?(ar?"للتأجير":"For lease"):(ar?"فرصة عقارية":"Property opportunity")}</p><h3>{p.name[locale]}</h3><p>{p.summary[locale]}</p><span className="lab-catalog-action">{ar?"تفاصيل المشروع":"Project details"} <span>{arrow}</span></span></div></Link></article>)}</div>
 {unavailable&&<p className="lab-catalog-note" role="status">{ar?"قد لا تظهر جميع المشاريع المحدثة حاليًا.":"Some updated projects may be unavailable at the moment."}</p>}
 {coming.length>0&&<section className="lab-extra-projects" aria-label={ar?"المشاريع القادمة":"Upcoming projects"}><LabSectionHeading title={ar?"المشاريع القادمة":"Upcoming projects"}/><div className="lab-catalog-grid">{coming.map(extra)}</div></section>}
 {past.length > 0 && <section className="lab-extra-projects" aria-label={ar?"المشاريع السابقة":"Past projects"}><LabSectionHeading title={ar?"المشاريع السابقة":"Past projects"}/><div className="lab-catalog-grid">{past.map(extra)}</div></section>}
 </section></main>
}
