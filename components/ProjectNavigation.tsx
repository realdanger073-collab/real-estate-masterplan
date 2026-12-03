import Link from "next/link";
import type { Locale } from "@/lib/i18n";

export function ProjectNavigation({ locale, sections }: {
  locale: Locale;
  sections: readonly { id: string; label: string }[];
}) {
  const ar = locale === "ar";
  return (
    <nav aria-label={ar ? "أقسام المشروع" : "Project sections"} className="border-b border-ink/15 bg-white text-ink">
      <ul className="mx-auto flex max-w-[1600px] flex-wrap gap-x-6 px-6 text-sm font-semibold">
        <li><Link href={`/${locale}#projects`} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{ar ? "مشاريع عوايد" : "Awaed projects"}</Link></li>
        {sections.map(({ id, label }) => (
          <li key={id}><a href={`#${id}`} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{label}</a></li>
        ))}
      </ul>
    </nav>
  );
}
