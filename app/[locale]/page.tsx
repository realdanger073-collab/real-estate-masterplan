import { SHOW_PUBLIC_MASTERPLAN } from "@/lib/public-navigation";
import { companyIdentity, companyOffice } from "@/lib/company-identity";
import { HeroPhoto } from "@/components/PublicHero";
import { projectImages } from "@/lib/project-imagery";
import { portfolio, portfolioHref } from "@/lib/portfolio";
import { isBashayerPublic } from "@/lib/projects";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/dictionaries";
import { isLocale } from "@/lib/i18n";
import { getSiteUrl } from "@/lib/site-url";
import "./home-lab.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: { absolute: getDictionary(locale).meta.title } };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  const ar = locale === "ar";
  const siteUrl = `${getSiteUrl()}/`;
  const organizationId = `${siteUrl}#organization`;
  const websiteId = `${siteUrl}#website`;
  const brandName = getDictionary("ar").brand.name;
  const alternateName = getDictionary("en").brand.name;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: siteUrl,
        name: brandName,
        alternateName,
        description: dict.meta.description,
        inLanguage: ["ar", "en"],
        publisher: { "@id": organizationId },
      },
      {
        "@type": "Organization",
        "@id": organizationId,
        name: brandName,
        alternateName,
        url: siteUrl,
        location: {
          "@type": "Place",
          name: ar ? "مقر عوايد العقارية" : "Awaed Real Estate office",
          hasMap: companyOffice.mapUrl,
          address: { "@type": "PostalAddress", streetAddress: companyOffice[locale].streetAddress, addressLocality: companyOffice[locale].locality, postalCode: companyOffice.postalCode, addressCountry: companyOffice.country },
        },
        address: { "@type": "PostalAddress", streetAddress: companyOffice[locale].streetAddress, addressLocality: companyOffice[locale].locality, postalCode: companyOffice.postalCode, addressCountry: companyOffice.country },
        logo: {
          "@type": "ImageObject",
          url: `${siteUrl}awaed-icon-512.png`,
          width: 512,
          height: 512,
        },
      },
    ],
  };

  const showBashayer = await isBashayerPublic();

  const identity = companyIdentity[locale];
  const projects = portfolio.filter(project => project.key !== "al-bashayer" || showBashayer);
  const [featured, ...otherProjects] = projects;
  const arrow = ar ? "←" : "→";
  const dohaHref = portfolioHref(locale, featured);
  return (
    <main id="main-content" tabIndex={-1} className="lab-home-v2 lab-home-v3" data-design-revision="editorial-07">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <section className="lab-masthead" aria-label={identity.name}>
        <div className="lab-masthead-copy">
          <p className="lab-kicker"><span/> {ar ? "عوايد العقارية" : "AWAED REAL ESTATE"}</p>
          <h1>{ar ? <>نُسوّق الفرص<br/><em>ونصنع القيمة</em></> : <>We market opportunities<br/><em>and create value.</em></>}</h1>
          <p className="lab-masthead-lead">{ar ? "فرص عقارية، حلول تطويرية، وشراكات تصنع مستقبل الأصول العقارية." : "Real estate opportunities, development solutions and partnerships that shape the future of property assets."}</p>
          <div className="lab-masthead-actions">
            <a href="#projects" className="lab-action lab-action-gold">{ar ? "استكشف مشاريعنا" : "Explore our projects"} <span aria-hidden="true">{arrow}</span></a>
            <Link href={`/${locale}/about#contact`} className="lab-action lab-action-outline">{ar ? "تواصل مع المبيعات" : "Contact sales"}</Link>
          </div>
          <div className="lab-masthead-index"><span dir="ltr">AWAED</span><span>{ar ? "فرصنا العقارية" : "OUR PORTFOLIO"}</span><i/></div>
        </div>
        <Link href={dohaHref} className="lab-masthead-visual" aria-label={featured.name[locale]}>
          <HeroPhoto image={projectImages["doha-hills"]} priority sizes="(min-width: 900px) 58vw, 100vw"/>
          <div className="lab-visual-tag">{ar ? "تصوّر مستقبلي" : "Future concept"}</div>
          <div className="lab-visual-caption"><div><p>{ar ? "المشروع الأبرز · شمال جدة" : "FEATURED PROJECT · NORTH JEDDAH"}</p><h2>{featured.name[locale]}</h2></div><span className="lab-visual-cta">{ar?"تفاصيل المشروع":"Project details"} <span aria-hidden="true">{arrow}</span></span></div>
        </Link>
      </section>

      <section id="projects" className="lab-section lab-projects">
        <div className="lab-section-head"><div><p className="lab-kicker"><span/> {ar ? "محفظة المشاريع" : "OUR PORTFOLIO"}</p><h2>{ar ? "اكتشف مشاريعنا" : "Discover our projects"}</h2></div><Link href={`/${locale}/projects`} className="lab-text-action">{ar ? "جميع المشاريع" : "All projects"} <span aria-hidden="true">{arrow}</span></Link></div>
        <div className="lab-project-grid lab-compact-grid">
          {otherProjects.map(project=><article key={project.key} className="lab-project-card"><Link href={portfolioHref(locale,project)}><div className="lab-project-image"><HeroPhoto image={projectImages[project.key]} sizes="(min-width: 900px) 30vw, 90vw"/><span>{ar ? "تصوّر مستقبلي" : "Future concept"}</span></div><div className="lab-project-body"><p className="lab-project-type">{project.kind==="upcoming" ? (ar?"رغبات الشراء":"Purchase interest") : project.kind==="lease" ? (ar?"للتأجير":"For lease") : (ar?"فرصة عقارية":"Real estate opportunity")}</p><h3>{project.name[locale]}</h3><p>{project.summary[locale]}</p><div className="lab-card-end"><span>{ar?"تفاصيل المشروع":"Project details"}</span><span aria-hidden="true">{arrow}</span></div></div></Link></article>)}
        </div>
      </section>
      {SHOW_PUBLIC_MASTERPLAN && <section className="lab-plan lab-plan-compact">
        <div className="lab-plan-art"><img src="/doha-hills-plan-cover.webp" alt={ar?"مخطط الدوحة هيلز":"Doha Hills masterplan"} loading="lazy" decoding="async"/><div className="lab-plan-label"><i/>{ar?"المخطط العقاري":"MASTERPLAN"}</div></div>
        <div className="lab-plan-copy"><p className="lab-kicker"><span/> {ar?"تجربة رقمية":"DIGITAL EXPERIENCE"}</p><h2>{ar?"استكشف المخططات التفاعلية":"Explore interactive masterplans"}</h2><p>{ar?"تعرّف على مواقع المشاريع والقطع وتفاصيلها.":"Discover project locations, plots and details."}</p><Link href={`/${locale}/masterplan`} className="lab-action lab-action-gold">{ar?"استكشف المخطط":"Explore masterplan"}<span aria-hidden="true">{arrow}</span></Link></div>
      </section>}
      <section className="lab-section lab-final">
        <div className="lab-final-about"><p className="lab-kicker"><span/> {ar?"عوايد العقارية":"AWAED REAL ESTATE"}</p><h2>{ar?"نحو قيمة عقارية مستدامة":"Creating lasting real estate value"}</h2><p>{ar?"نتخصص في تسويق الفرص العقارية، وتطوير الأراضي، وبناء الشراكات الاستراتيجية.":"We specialize in real estate marketing, land development and strategic partnerships."}</p><Link className="lab-text-action" href={`/${locale}/about`}>{ar?"تعرّف علينا":"About us"} <span aria-hidden="true">{arrow}</span></Link></div>
        <div className="lab-final-links">
          <Link href={`/${locale}/services`} className="lab-final-link"><span><strong>{ar?"خدماتنا العقارية":"Our services"}</strong><small>{ar?"التسويق والتطوير":"Marketing and development"}</small></span><span aria-hidden="true">{arrow}</span></Link>
          <Link id="partnerships" href={`/${locale}/services#partnerships`} className="lab-final-link"><span><strong>{ar?"شراكات التطوير":"Development partnerships"}</strong><small>{ar?"لملّاك الأراضي والمطورين":"For landowners and developers"}</small></span><span aria-hidden="true">{arrow}</span></Link>
          <Link id="contact" href={`/${locale}/about#contact`} className="lab-final-link lab-final-contact"><span><strong>{ar?"تواصل مع فريق المبيعات":"Contact the sales team"}</strong><small>{ar?"نساعدك في اختيار الفرصة المناسبة":"Find the right opportunity"}</small></span><span aria-hidden="true">{arrow}</span></Link>
        </div>
      </section>
    </main>
  );
}
