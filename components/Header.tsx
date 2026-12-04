"use client";

import { useRef } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/lib/dictionaries";
import type { Locale } from "@/lib/i18n";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function Header({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();
  const links = [
    { href: `/${locale}`, label: dict.nav.home },
    { href: `/${locale}/projects`, label: dict.nav.project },
    { href: `/${locale}/masterplan`, label: dict.nav.masterplan },
    { href: `/${locale}/services`, label: dict.nav.services },
    { href: `/${locale}/gallery`, label: locale === "ar" ? "المعرض" : "Gallery" },
  ];

  return (
    <header onKeyDown={(event) => { if (event.key === "Escape" && menu.current?.open) { menu.current.open = false; menu.current.querySelector("summary")?.focus(); } }} className="awaed-site-header sticky top-0 z-40">
      <div className="mx-auto flex w-full min-w-0 max-w-[1600px] items-center justify-between gap-3 px-5 py-2 sm:px-8 2xl:px-12">
        <Link href={`/${locale}`} aria-label={locale === "ar" ? "عوايد العقارية - الرئيسية" : "Awaed Real Estate - Home"} className="flex shrink-0 items-center">
          <Image src="/awaed-logo.webp" alt={locale === "ar" ? "شعار عوايد العقارية" : "Awaed Real Estate logo"} width={550} height={699} unoptimized priority className="h-[48px] sm:h-[60px] w-auto object-contain" />
        </Link>

        <nav aria-label={dict.nav.label} className="hidden items-center gap-7 2xl:gap-9 whitespace-nowrap text-[15px] 2xl:text-[17px] font-medium text-[#294B63] lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} aria-current={pathname === l.href ? "page" : undefined} className="whitespace-nowrap border-b border-transparent py-2 transition-colors hover:border-[#F7CE1C] hover:text-[#A98500] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F7CE1C]">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <LanguageSwitcher locale={locale} label={dict.lang.switchTo} ariaLabel={dict.lang.switchLabel} />
          <details key={pathname} ref={menu} className="group lg:hidden">
            <summary aria-label={locale === "ar" ? "القائمة" : "Menu"} className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full border border-[#042A46]/20 [&::-webkit-details-marker]:hidden"><span aria-hidden="true" className="text-2xl group-open:hidden">☰</span><span aria-hidden="true" className="hidden text-2xl group-open:block">×</span></summary>
            <nav aria-label={dict.nav.label} className="absolute inset-x-0 top-full hidden max-h-[75svh] group-open:block overflow-y-auto border-t border-[#042A46]/10 bg-white/95 backdrop-blur-xl px-6 py-5 shadow-xl">
              {links.map(l => <Link key={l.href} href={l.href} aria-current={pathname === l.href ? "page" : undefined} className="block border-b border-[#042A46]/10 py-3.5 text-lg text-[#042A46] hover:bg-white/60">{l.label}</Link>)}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
