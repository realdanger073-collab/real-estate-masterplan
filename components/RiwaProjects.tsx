import { isBashayerPublic } from "@/lib/projects";
import Link from "next/link";
import { portfolio, portfolioHref } from "@/lib/portfolio";
import type { Locale } from "@/lib/i18n";
import { HeroPhoto } from "./PublicHero";
import { projectImages } from "@/lib/project-imagery";

export async function RiwaProjects({ locale, includeDoha = false }: { locale: Locale; includeDoha?: boolean }) {
  const showBashayer = await isBashayerPublic();
  return (
    <section className="awaed-shell awaed-section">
      {!includeDoha && <h2 className="awaed-section-title mb-7">{locale === "ar" ? "مشاريع عوايد العقارية" : "Awaed Real Estate projects"}</h2>}
      <div className="awaed-portfolio-grid">
        {portfolio.slice(includeDoha ? 0 : 1).filter(project => project.key !== "al-bashayer" || showBashayer).map(project => (
          <article key={project.key} className={project.key === "doha-hills" ? "awaed-portfolio-feature" : undefined}>
            <Link href={portfolioHref(locale, project)} className="awaed-photo-story awaed-reveal">
              <HeroPhoto image={projectImages[project.key]} sizes={project.key === "doha-hills" ? "(min-width: 1600px) 1440px, 90vw" : "(min-width: 1600px) 720px, (min-width: 768px) 45vw, 90vw"} />
              <div className="awaed-photo-story__copy">
                <h3>{project.name[locale]}</h3>
                <p>{project.summary[locale]}</p>
                <span className="awaed-photo-story__link">{locale === "ar" ? "تفاصيل المشروع" : "Project details"} <span aria-hidden="true">{locale === "ar" ? "←" : "→"}</span></span>
              </div>
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
