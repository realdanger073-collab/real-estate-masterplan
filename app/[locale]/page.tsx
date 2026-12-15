import { localeAlternates } from "@/lib/canonical-navigation";
import { Suspense } from "react";
import { companyIdentity, companyOffice } from "@/lib/company-identity";
import { HeroPhoto, ViewportHeroPhoto } from "@/components/PublicHero";
import { projectImages } from "@/lib/project-imagery";
import { portfolio, portfolioHref } from "@/lib/portfolio";
import { isBashayerPublic } from "@/lib/projects";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/dictionaries";
import { isLocale, type Locale } from "@/lib/i18n";
import { getSiteUrl } from "@/lib/site-url";
import "./home-lab.css";
import "../home-stacked.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: { absolute: getDictionary(locale).meta.title }, alternates: localeAlternates(locale) };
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

  const identity = companyIdentity[locale];
  const [featured] = portfolio;
  const arrow = ar ? "←" : "→";
  const dohaHref = portfolioHref(locale, featured);
  return (
    <main id="main-content" tabIndex={-1} className="lab-home-v2 lab-home-v3 signature02-home awaed-home-stacked" data-design-revision="editorial-07">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <section className="lab-masthead" aria-label={identity.name}>
        <div className="lab-masthead-copy">
          <div className="lab-masthead-identity">
            <p className="lab-kicker">{ar ? "عوايد العقارية" : "AWAED REAL ESTATE"}</p>
            <h1>{ar ? "نُسوّق الفرص ونصنع القيمة" : "We market opportunities and create value."}</h1>
            <p className="lab-masthead-lead">{ar ? "نسوّق العقارات، ونطوّر الأراضي، ونبني الشراكات." : "Real estate marketing, land development and partnerships."}</p>
          </div>
          <div className="lab-masthead-actions">
            <a href="#projects" className="lab-action lab-action-gold">{ar ? "استكشف مشاريعنا" : "Explore our projects"} <span aria-hidden="true">{arrow}</span></a>
            <Link prefetch={false} href={`/${locale}/about#contact`} className="lab-action lab-action-outline">{ar ? "تواصل مع المبيعات" : "Contact sales"} <span aria-hidden="true">{arrow}</span></Link>
          </div>
        </div>
      </section>
      <section className="awaed-home-featured" aria-labelledby="awaed-featured-title">
        <Link href={dohaHref} prefetch={false} className="lab-masthead-visual">
          <HeroPhoto image={projectImages["doha-hills"]} priority sizes="100vw"/>
          <div className="lab-visual-tag">{ar ? "تصوّر مستقبلي" : "Future concept"}</div>
          <div className="lab-visual-caption"><div><p>{ar ? "حي قباء · شمال جدة" : "QUBA DISTRICT · NORTH JEDDAH"}</p><h2 id="awaed-featured-title">{featured.name[locale]}</h2></div><span className="lab-visual-cta">{ar?"تفاصيل المشروع":"Project details"} <span aria-hidden="true">{arrow}</span></span></div>
        </Link>
      </section>

      <section id="projects" className="lab-section lab-projects">
        <div className="lab-section-head"><h2>{ar ? "اكتشف مشاريعنا" : "Discover our projects"}</h2><Link prefetch={false} href={`/${locale}/projects`} className="lab-text-action">{ar ? "جميع المشاريع" : "All projects"} <span aria-hidden="true">{arrow}</span></Link></div>
        <div className="lab-project-grid lab-compact-grid">
          {portfolio.map(project => project.key === "al-bashayer"
            ? <Suspense key={project.key} fallback={null}><OptionalHomeProject locale={locale} project={project} /></Suspense>
            : <HomeProjectCard key={project.key} locale={locale} project={project} />)}
        </div>
      </section>
      <section className="lab-section lab-final">
        <div className="lab-final-about"><p className="lab-kicker"><span/> {ar?"عوايد العقارية":"AWAED REAL ESTATE"}</p><h2>{ar?"نحو قيمة عقارية مستدامة":"Creating lasting real estate value"}</h2><p>{ar?"نتخصص في تسويق الفرص العقارية، وتطوير الأراضي، وبناء الشراكات الاستراتيجية.":"We specialize in real estate marketing, land development and strategic partnerships."}</p><Link prefetch={false} className="lab-text-action" href={`/${locale}/about`}>{ar?"تعرّف علينا":"About us"} <span aria-hidden="true">{arrow}</span></Link></div>
        <div className="lab-final-links">
          <Link prefetch={false} href={`/${locale}/services`} className="lab-final-link"><span><strong>{ar?"خدماتنا العقارية":"Our services"}</strong><small>{ar?"التسويق والتطوير":"Marketing and development"}</small></span><span aria-hidden="true">{arrow}</span></Link>
          <Link prefetch={false} id="partnerships" href={`/${locale}/services#partnerships`} className="lab-final-link"><span><strong>{ar?"شراكات التطوير":"Development partnerships"}</strong><small>{ar?"لملّاك الأراضي والمطورين":"For landowners and developers"}</small></span><span aria-hidden="true">{arrow}</span></Link>
          <Link prefetch={false} id="contact" href={`/${locale}/about#contact`} className="lab-final-link lab-final-contact"><span><strong>{ar?"تواصل مع فريق المبيعات":"Contact the sales team"}</strong><small>{ar?"نساعدك في اختيار الفرصة المناسبة":"Find the right opportunity"}</small></span><span aria-hidden="true">{arrow}</span></Link>
        </div>
      </section>
    </main>
  );
}

type HomeProject = (typeof portfolio)[number];

async function OptionalHomeProject({ project, locale }: { project: HomeProject; locale: Locale }) {
  return await isBashayerPublic() ? <HomeProjectCard project={project} locale={locale} /> : null;
}

function HomeProjectCard({ project, locale }: { project: HomeProject; locale: Locale }) {
  const ar = locale === "ar";
  const image = projectImages[project.key];
  const type = project.key === "doha-hills" ? (ar ? "أراضٍ سكنية" : "Residential land")
    : project.kind === "upcoming" ? (ar ? "رغبات الشراء" : "Purchase interest")
    : project.kind === "lease" ? (ar ? "للتأجير" : "For lease")
    : (ar ? "فرصة عقارية" : "Real estate opportunity");
  return (
    <article className="lab-project-card">
      <Link href={portfolioHref(locale, project)} prefetch={false}>
        <div className="lab-project-image">
          <ViewportHeroPhoto image={image} sizes="(min-width: 1100px) 23vw, (min-width: 600px) 46vw, 39vw" />
          <span>{ar ? "تصوّر مستقبلي" : "Future concept"}</span>
        </div>
        <div className="lab-project-body">
          <p className="lab-project-type">{type}</p>
          <h3>{project.name[locale]}</h3>
          <p>{project.summary[locale]}</p>
          <div className="lab-card-end"><span>{ar ? "تفاصيل المشروع" : "Project details"}</span><span aria-hidden="true">{ar ? "←" : "→"}</span></div>
        </div>
      </Link>
    </article>
  );
}
