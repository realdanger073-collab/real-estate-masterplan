"use client";

import { usePathname,useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { appendPublicQuery } from "@/lib/public-query";
import { isWebsiteAnalyticsPath } from "@/lib/website-analytics";
import type { Locale } from "@/lib/i18n";

export function LanguageSwitcher({
  locale,
  label,
  ariaLabel,
}: {
  locale: Locale;
  label: string;
  ariaLabel: string;
}) {
  const pathname = usePathname() || `/${locale}`;
  const target: Locale = locale === "ar" ? "en" : "ar";
  const rest = pathname.replace(/^\/(ar|en)/, "");
  const projectPath = rest.replace(/^\/upcoming\/riwa-([12])$/, "/riwa$1");
  const href = pathname === "/doha" ? "/en/projects/doha-hills"
    : target === "ar" && projectPath === "/projects/doha-hills" ? "/doha"
    : target === "ar" && /^\/riwa[12]$/.test(projectPath) ? projectPath
    : `/${target}${projectPath}`;

  const props={href,target,label,ariaLabel};
  return isWebsiteAnalyticsPath(pathname)?<Suspense fallback={<LanguageLink {...props}/>}><QueryLanguageLink {...props}/></Suspense>:<LanguageLink {...props}/>;
}
type LinkProps={href:string;target:Locale;label:string;ariaLabel:string};
function QueryLanguageLink(props:LinkProps){
  const search=useSearchParams();
  return <LanguageLink {...props} href={appendPublicQuery(props.href,new URLSearchParams(search.toString()))}/>;
}
function LanguageLink({href,target,label,ariaLabel}:LinkProps){
  return (
    <a
      href={href}
      hrefLang={target}
      lang={target}
      aria-label={ariaLabel + " — " + label}
      className="inline-flex min-h-11 items-center rounded-full border border-ink/25 px-4 text-base font-medium transition-colors hover:bg-ink hover:text-paper"
    >
      {label}
    </a>
  );
}
