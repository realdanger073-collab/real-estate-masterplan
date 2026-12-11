"use client";
import { SHOW_PUBLIC_MASTERPLAN } from "@/lib/public-navigation";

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
    ...(SHOW_PUBLIC_MASTERPLAN ? [{ href: `/${locale}/masterplan`, label: dict.nav.masterplan }] : []),
    { href: `/${locale}/services`, label: dict.nav.services },
    { href: `/${locale}/about`, label: dict.nav.about },
    { href: `/${locale}/gallery`, label: locale === "ar" ? "المعرض" : "Gallery" },
  ];

  const activeSection = (href: string) => {
    if (href === `/${locale}/projects`) return pathname === href || pathname.startsWith(href + "/") || /^\/(?:ar\/|en\/)?(?:doha|riwa[12]|stations\/[^/]+|upcoming\/[^/]+|project)(?:\/|$)/.test(pathname);
    return pathname === href || (href !== `/${locale}` && pathname.startsWith(href + "/"));
  };

  return (
    <header onKeyDown={(event) => { if (event.key === "Escape" && menu.current?.open) { menu.current.open = false; menu.current.querySelector("summary")?.focus(); } }} className="awaed-site-header sticky top-0 z-40">
      <div className="mx-auto flex w-full min-w-0 max-w-[1600px] items-center justify-between gap-3 px-5 py-2 sm:px-8 2xl:px-12">
        <Link href={`/${locale}`} aria-label={locale === "ar" ? "عوايد العقارية - الرئيسية" : "Awaed Real Estate - Home"} className="flex min-w-11 shrink-0 items-center">
          <Image src="/awaed-logo-header.webp" alt={locale === "ar" ? "شعار عوايد العقارية" : "Awaed Real Estate logo"} width={142} height={180} unoptimized loading="eager" className="h-[48px] sm:h-[60px] w-auto object-contain" />
        </Link>

        <nav aria-label={dict.nav.label} className="lab-main-nav hidden items-center gap-7 2xl:gap-9 whitespace-nowrap text-[15px] 2xl:text-[17px] font-medium text-[#294B63] lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} prefetch={false} aria-current={activeSection(l.href) ? (pathname === l.href ? "page" : "location") : undefined} className="whitespace-nowrap border-b border-transparent py-2 transition-colors hover:border-[#F7CE1C] hover:text-[#A98500] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F7CE1C] aria-[current]:border-[#A98500] aria-[current]:text-[#042A46]">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link href={`/${locale}/about#contact`} className="lab-header-contact !hidden lg:!inline-flex" prefetch={false}>{locale==="ar"?"تواصل معنا":"Contact us"}</Link>
          <LanguageSwitcher locale={locale} label={dict.lang.switchTo} ariaLabel={dict.lang.switchLabel} />
          <details key={pathname} ref={menu} className="group lg:hidden">
            <summary aria-label={locale === "ar" ? "القائمة" : "Menu"} className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full border border-[#042A46]/20 [&::-webkit-details-marker]:hidden">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 group-open:hidden" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="hidden size-5 group-open:block" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="m6 6 12 12M18 6 6 18" /></svg>
            </summary>
            <nav aria-label={dict.nav.label} className="absolute inset-x-0 top-full hidden max-h-[75svh] group-open:block overflow-y-auto border-t border-[#042A46]/10 bg-white/95 backdrop-blur-xl px-6 py-5 shadow-xl">
              {links.map(l => <Link key={l.href} href={l.href} prefetch={false} aria-current={activeSection(l.href) ? (pathname === l.href ? "page" : "location") : undefined} className="block border-b border-[#042A46]/10 py-3.5 text-lg text-[#042A46] hover:bg-white/60 aria-[current]:bg-[#F7F2E5] aria-[current]:font-semibold">{l.label}</Link>)}
              <div className="lab-mobile-secondary"><Link href={`/${locale}/properties`} prefetch={false}>{dict.nav.properties}</Link><Link href={`/${locale}/offers`} prefetch={false}>{dict.nav.offers}</Link><Link className="lab-header-contact" href={`/${locale}/about#contact`} prefetch={false} onClick={()=>{if(menu.current)menu.current.open=false}}>{locale==="ar"?"تواصل مع المبيعات":"Contact sales"}</Link></div>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
