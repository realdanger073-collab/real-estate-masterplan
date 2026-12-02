"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/lib/dictionaries";
import type { Locale } from "@/lib/i18n";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function Header({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();
  useEffect(() => { if (menu.current) menu.current.open = false; }, [pathname]);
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
    <header onKeyDown={(event) => { if (event.key === "Escape" && menu.current?.open) { menu.current.open = false; menu.current.querySelector("summary")?.focus(); } }} className="sticky top-0 z-40 border-b border-[#042A46]/10 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex w-full min-w-0 max-w-[1440px] items-center justify-between gap-4 px-5 py-3 sm:px-10">
        <Link href={`/${locale}`} aria-label={locale === "ar" ? "عوايد العقارية - الرئيسية" : "Awaed Real Estate - Home"} className="flex shrink-0 items-center">
          <Image src="/awaed-logo.webp" alt={locale === "ar" ? "شعار عوايد العقارية" : "Awaed Real Estate logo"} width={550} height={699} unoptimized priority className="h-[52px] sm:h-[64px] w-auto object-contain" />
        </Link>

        <nav aria-label={dict.nav.label} className="hidden items-center gap-5 whitespace-nowrap text-sm font-medium text-[#294B63] xl:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} aria-current={pathname === l.href ? "page" : undefined} className="whitespace-nowrap border-b border-transparent py-2 transition-colors hover:border-[#F7CE1C] hover:text-[#A98500] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F7CE1C]">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <LanguageSwitcher locale={locale} label={dict.lang.switchTo} ariaLabel={dict.lang.switchLabel} />
          <details ref={menu} className="group xl:hidden">
            <summary aria-label={locale === "ar" ? "القائمة" : "Menu"} className="flex size-11 cursor-pointer list-none items-center justify-center border border-[#042A46]/20 [&::-webkit-details-marker]:hidden"><span aria-hidden="true" className="text-2xl group-open:hidden">☰</span><span aria-hidden="true" className="hidden text-2xl group-open:block">×</span></summary>
            <nav aria-label={dict.nav.label} className="absolute inset-x-0 top-full max-h-[75svh] overflow-y-auto border-t border-[#042A46]/10 bg-white/90 backdrop-blur-xl px-6 py-5 shadow-xl">
              {links.map(l => <Link key={l.href} href={l.href} aria-current={pathname === l.href ? "page" : undefined} onClick={() => { if (menu.current) menu.current.open = false; }} className="block border-b border-[#042A46]/10 py-3 text-base text-[#042A46] hover:bg-white/60">{l.label}</Link>)}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
