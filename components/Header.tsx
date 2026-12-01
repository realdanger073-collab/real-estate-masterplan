import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/lib/dictionaries";
import type { Locale } from "@/lib/i18n";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function Header({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const links = [
    { href: `/${locale}`, label: dict.nav.home },
    { href: `/${locale}/properties`, label: dict.nav.properties },
    { href: `/${locale}/projects`, label: dict.nav.project },
    { href: `/${locale}/about`, label: dict.nav.about },
    { href: `/${locale}/masterplan`, label: dict.nav.masterplan },
    { href: `/${locale}/services`, label: dict.nav.services },
    { href: `/${locale}/offers`, label: dict.nav.offers },
    { href: `/${locale}#contact`, label: dict.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-20 border-b border-[#DCE5EB] bg-white/95 shadow-[0_2px_18px_rgba(4,42,70,0.045)] backdrop-blur">
      <div className="mx-auto flex w-full min-w-0 max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-2.5 sm:px-8">
        <Link href={`/${locale}`} aria-label={locale === "ar" ? "عوايد - الرئيسية" : "Awaed - Home"} className="flex shrink-0 items-center">
          <Image src="/Awaed-logo2.png" alt={locale === "ar" ? "شعار عوايد" : "Awaed logo"} width={2158} height={2578} unoptimized priority className="h-[58px] w-auto object-contain" />
        </Link>

        <nav aria-label={dict.nav.label} className="order-3 flex w-full min-w-0 max-w-full flex-nowrap gap-x-5 overflow-x-auto whitespace-nowrap pb-1 text-sm font-medium text-[#294B63] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:order-none lg:w-auto lg:gap-5 lg:pb-0">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="whitespace-nowrap rounded-sm py-1 transition-colors hover:text-[#A98500] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F7CE1C]">
              {l.label}
            </Link>
          ))}
        </nav>

        <LanguageSwitcher locale={locale} label={dict.lang.switchTo} ariaLabel={dict.lang.switchLabel} />
      </div>
    </header>
  );
}
