import Link from "next/link";
import type { Dictionary } from "@/lib/dictionaries";
import type { Locale } from "@/lib/i18n";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function Header({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const links = [
    { href: `/${locale}`, label: dict.nav.home },
    { href: `/${locale}/properties`, label: dict.nav.properties },
    { href: `/${locale}/project`, label: dict.nav.project },
    { href: `/${locale}/about`, label: dict.nav.about },
    { href: `/${locale}/masterplan`, label: dict.nav.masterplan },
    { href: `/${locale}/services`, label: dict.nav.services },
    { href: `/${locale}/offers`, label: dict.nav.offers },
    { href: `/${locale}#contact`, label: dict.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-20 border-b border-ink/10 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3">
        <Link href={`/${locale}`} className="flex flex-col leading-tight">
          <span className="text-lg font-bold">{dict.brand.name}</span>
          <span className="text-xs text-ink-soft">{dict.brand.tagline}</span>
        </Link>

        <nav aria-label={dict.nav.label} className="order-3 flex w-full flex-nowrap gap-x-5 overflow-x-auto whitespace-nowrap pb-1 text-sm font-medium [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:order-none sm:w-auto sm:gap-6 sm:overflow-visible sm:pb-0">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="whitespace-nowrap rounded-sm py-1 transition-colors hover:text-sea focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sea">
              {l.label}
            </Link>
          ))}
        </nav>

        <LanguageSwitcher locale={locale} label={dict.lang.switchTo} ariaLabel={dict.lang.switchLabel} />
      </div>
    </header>
  );
}
