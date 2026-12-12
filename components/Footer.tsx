import { Suspense } from "react";
import { SHOW_PUBLIC_MASTERPLAN } from "@/lib/public-navigation";
import { companyIdentity, companyOffice } from "@/lib/company-identity";
import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/lib/dictionaries";
import { createClient } from "@/lib/supabase/server";
import { salesContacts } from "@/lib/sales-contacts";
import { companySocialLinks } from "@/lib/company-social";
import { SalesWhatsApp } from "./SalesWhatsApp";

type SiteProfile = {
  company_name_ar?: string;
  company_name_en?: string;
  email?: string;
  instagram?: string;
  x?: string;
  snapchat?: string;
  tiktok?: string;
  linkedin?: string;
};

async function readSiteProfile(): Promise<SiteProfile> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return {};
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("project_content").select("value").eq("key", "site_profile").maybeSingle();
    return (data?.value ?? {}) as SiteProfile;
  } catch {
    return {};
  }
}

async function FooterCompanyName({ profile, locale, fallback }: { profile: Promise<SiteProfile>; locale: "ar" | "en"; fallback: string }) {
  const { company_name_ar, company_name_en } = await profile;
  return (locale === "ar" ? company_name_ar : company_name_en) || fallback;
}

async function FooterEmail({ profile }: { profile: Promise<SiteProfile> }) {
  const { email } = await profile;
  return email ? <a href={'mailto:' + email} className="w-fit max-w-full break-all hover:text-[#F7CE1C]">{email}</a> : null;
}

async function FooterSocialLinks({ profile }: { profile: Promise<SiteProfile> }) {
  const siteProfile = await profile;
  return <FooterSocialList profile={siteProfile} />;
}

function FooterSocialList({ profile }: { profile: SiteProfile }) {
  const socials = companySocialLinks({
    ...profile,
    snapchat: profile.snapchat || "https://www.snapchat.com/add/awaedreal",
    tiktok: profile.tiktok || "https://www.tiktok.com/@awaedreal",
  });
  return (
    <div className="lab-footer-social mt-3 flex flex-wrap gap-2 text-white/75">
      {socials.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noreferrer" className="underline-offset-4 hover:text-[#F7CE1C] hover:underline">{name === "Snapchat" ? <svg aria-hidden="true" viewBox="0 0 24 24" className="inline-block size-5 me-2" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M12 3c-3 0-5 2-5 5v3l-3 2 3 2 1 3 4-1 4 1 1-3 3-2-3-2V8c0-3-2-5-5-5Z" strokeLinejoin="round"/></svg> : name === "TikTok" ? <svg aria-hidden="true" viewBox="0 0 24 24" className="inline-block size-5 me-2" fill="currentColor"><path d="M14 3h3c0 3 2 5 5 5v3c-2 0-4-1-5-2v8a6 6 0 1 1-6-6v3a3 3 0 1 0 3 3Z"/></svg> : null}{name}</a>)}
    </div>
  );
}

export function Footer({ dict, locale }: { dict: Dictionary; locale: "ar" | "en" }) {
  // Stream the editable profile without delaying the page or the privacy controls.
  const profile = readSiteProfile();
  const ar = locale === "ar";
  const about = companyIdentity[locale].slogan;
  const address = companyOffice[locale].address;

  return (
    <footer className="awaed-site-footer border-t border-[#F7CE1C]/40 bg-[#031F35] text-white">
      <div className="awaed-shell awaed-footer-grid lab-footer-grid grid gap-8 py-12 md:grid-cols-2 lg:grid-cols-4 [&>*]:min-w-0">
        <div>
          <Image src="/awaed-logo-header.webp" alt={ar ? "شعار عوايد العقارية" : "Awaed Real Estate logo"} width={142} height={180} unoptimized className="mb-3 h-[64px] w-auto rounded-sm bg-white p-1.5 object-contain" />
          <p className="text-lg font-bold"><Suspense fallback={dict.brand.name}><FooterCompanyName profile={profile} locale={locale} fallback={dict.brand.name} /></Suspense></p><p className="mt-2 text-xs text-white/70">{ar?"الاسم المسجل: شركة عوايد العقاريه":"Registered legal name: شركة عوايد العقاريه"} · <bdi>7052575896</bdi></p>
          {about && <p className="mt-3 max-w-md text-base leading-8 text-white/70">{about}</p>}
          <a href={companyOffice.mapUrl} target="_blank" rel="noopener noreferrer" className="mt-3 block max-w-md text-sm leading-7 text-white/85 underline underline-offset-4 hover:text-[#F7CE1C]">{address}<span className="block font-semibold text-[#F7CE1C]">{ar ? "موقع مقر عوايد على الخريطة" : "View Awaed office on Google Maps"}</span></a>
        </div>
        <div>
          <h2>
            <a href={`/${locale}/about#contact`} className="inline-flex min-h-11 items-center rounded-lg bg-[#F7CE1C] px-4 text-sm font-bold text-[#042A46] hover:bg-white">
              {ar ? "تواصل معنا" : "Contact us"}
            </a>
          </h2>
          <div className="mt-3 flex flex-col gap-2 text-base text-white/90">
            {salesContacts.map(phone => <details key={phone} name="awaed-footer-contact" className="group rounded-lg border border-white/25 bg-white/5">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-3 py-2 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F7CE1C] [&::-webkit-details-marker]:hidden">
                <span className="flex min-w-0 items-center gap-2">
                  <svg aria-hidden="true" className="size-4 shrink-0 text-[#F7CE1C]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.8 3.4a2 2 0 0 1-.6 2.1L8 10.5a16 16 0 0 0 5.5 5.5l1.3-1.3a2 2 0 0 1 2.1-.6l3.4.8a2 2 0 0 1 1.7 2Z"/></svg>
                  <bdi dir="ltr" className="text-sm font-semibold tabular-nums sm:text-base">{phone}</bdi>
                </span>
                <svg aria-hidden="true" className="size-4 shrink-0 transition-transform group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6"/></svg>
              </summary>
              <div className="grid grid-cols-2 gap-2 border-t border-white/15 p-2">
                <a href={`tel:${phone}`} className="flex min-h-11 items-center justify-center rounded-md border border-white/40 px-2 py-2 text-center text-sm font-semibold hover:bg-white/10">{ar ? "اتصال" : "Call"}</a>
                <SalesWhatsApp locale={locale} phone={phone} label={ar ? "واتساب" : "WhatsApp"} className="min-h-11 rounded-md bg-brass px-2 py-2 text-center text-sm font-bold text-ink hover:bg-white" />
              </div>
            </details>)}
            <Suspense fallback={null}><FooterEmail profile={profile} /></Suspense>
          </div>
        </div>
        <nav aria-label={ar ? "روابط الموقع" : "Site links"}>
          <h2 className="font-semibold text-[#F7CE1C]">{ar ? "استكشف عوايد العقارية" : "Explore Awaed Real Estate"}</h2>
          <div className="lab-footer-links mt-4 text-white/80">{[["",dict.nav.home],["projects",dict.nav.project],...(SHOW_PUBLIC_MASTERPLAN ? [["masterplan",dict.nav.masterplan]] : []),["properties",dict.nav.properties],["about",dict.nav.about],["services",dict.nav.services],["gallery",ar ? "المعرض" : "Gallery"],["offers",dict.nav.offers]].map(([path,label]) => <Link key={path} prefetch={false} href={path ? `/${locale}/${path}` : `/${locale}`} className="hover:text-[#F7CE1C]">{label}</Link>)}</div>
        </nav>
        <div>
          <h2 className="font-semibold text-[#F7CE1C]">{ar ? "تابعنا" : "Follow us"}</h2>
          <Suspense fallback={<FooterSocialList profile={{}} />}>
            <FooterSocialLinks profile={profile} />
          </Suspense>
        </div>
      </div>
      <nav aria-label={ar?"السياسات والشكاوى":"Policies and complaints"} className="awaed-shell flex flex-wrap gap-x-5 gap-y-3 border-t border-white/10 py-4 text-sm text-white/85">{[["legal/privacy",ar?"سياسة الخصوصية":"Privacy policy"],["legal/terms",ar?"شروط الاستخدام":"Terms of use"],["legal/intellectual-property",ar?"حقوق الملكية الفكرية":"Intellectual property"],["complaints",ar?"مركز الشكاوى":"Complaints"],["advertisers",ar?"تسجيل المعلنين":"Advertiser registration"]].map(([p,l])=><Link key={p} href={`/${locale}/${p}`} prefetch={false} className="hover:underline">{l}</Link>)}</nav>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-2 px-5 py-4 text-sm text-white/55 sm:flex-row sm:justify-between sm:px-8 lg:px-12">
          <p>© {new Date().getFullYear()} {dict.footer.rights}</p>
          <div className="lab-footer-legal"><p>{dict.footer.demoNote}</p><Link href={`/${locale}/about#company-credentials-heading`}>{ar?"التراخيص والاعتمادات":"Licenses and registration"}</Link></div><div className="text-sm"><span>{ar ? "إعدادات الخصوصية" : "Privacy settings"}</span><div id="awaed-privacy-controls" className="mt-2 grid gap-2" /></div>
        </div>
      </div>
    </footer>
  );
}
