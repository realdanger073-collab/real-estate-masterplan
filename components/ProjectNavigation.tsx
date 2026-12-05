import Link from "next/link";
import type { Locale } from "@/lib/i18n";

export function ProjectNavigation({ locale, sections, showProjects = true }: {
  locale: Locale;
  showProjects?: boolean;
  sections: readonly { id: string; label: string }[];
}) {
  const ar = locale === "ar";
  return (
    <nav aria-label={ar ? "أقسام المشروع" : "Project sections"} className="awaed-section-nav border-b border-ink/15 bg-white text-ink">
      <ul className="awaed-shell flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm font-semibold sm:gap-x-8">
        {showProjects && <li><Link href={`/${locale}#projects`} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{ar ? "مشاريع عوايد" : "Awaed projects"}</Link></li>}
        {sections.map(({ id, label }) => (
          <li key={id}><a href={`#${id}`} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{label}</a></li>
        ))}
      </ul>
    </nav>
  );
}
