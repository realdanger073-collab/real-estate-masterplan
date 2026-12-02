import Link from "next/link";
import { demandProjects } from "@/lib/lead-options";
import type { Locale } from "@/lib/i18n";

export function RiwaProjects({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  return (
    <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
      <h2 className="text-3xl font-bold text-ink">{ar ? "المشاريع القادمة" : "Upcoming projects"}</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {(["riwa-1", "riwa-2"] as const).map((key) => (
          <article key={key} className="border-t-4 border-brass bg-ink p-8 text-white">
            <h3 className="text-3xl font-bold">{demandProjects[key][locale]}</h3>
            <Link href={`/${locale}/upcoming/${key}`} className="mt-5 inline-block text-brass underline underline-offset-4">
              {ar ? "سجّل رغبتك بالشراء" : "Register purchase interest"}
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
