import type { Locale } from "@/lib/i18n";

export function ProjectNavigation({ locale, target = "contact" }: { locale: Locale; target?: string }) {
  const ar = locale === "ar";
  return <nav aria-label={ar ? "أقسام المشروع" : "Project sections"} className="awaed-section-nav border-b border-ink/15 bg-white text-ink">
    <div className="awaed-shell flex justify-center text-sm font-semibold">
      <a href={"#"+target} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{ar ? "رغبة الشراء" : "Purchase interest"}</a>
    </div>
  </nav>;
}
