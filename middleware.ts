import { NextRequest, NextResponse } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { defaultLocale, locales } from "@/lib/i18n";
import { resolveCampaignAlias } from "@/lib/campaign-short-links";
import { homeRedirectPath } from "@/lib/canonical-navigation";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  // Supabase may return the recovery code to the configured Site URL.
  if (pathname === "/" && req.nextUrl.searchParams.has("code")) {
    const callback = req.nextUrl.clone();
    callback.pathname = "/admin/auth/recovery";
    return NextResponse.rewrite(callback);
  }
  const homePath = homeRedirectPath(pathname, req.nextUrl.searchParams.has("code"), req.method);
  if (homePath) {
    const target = req.nextUrl.clone();
    target.pathname = homePath;
    return NextResponse.redirect(target, 308);
  }
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");
  const hasLocale = locales.some(
    (locale) => pathname === "/" + locale || pathname.startsWith("/" + locale + "/"),
  );

  const requestHeaders = new Headers(req.headers);
  // Derive from the actual route, never trust a caller-supplied locale header.
  requestHeaders.set("x-awaed-locale", /^\/en(?:\/|$)/.test(pathname) ? "en" : "ar");
  let response = NextResponse.next({ request: { headers: requestHeaders } });

  // Public pages do not need an auth refresh. Keep Supabase middleware work
  // limited to the admin area so an auth/network issue cannot take down the site.
  if (isAdminPath && pathname !== "/admin/auth/recovery") {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (url && key) {
      try {
        const supabase = createServerClient(url, key, {
          cookies: {
            getAll: () => req.cookies.getAll(),
            setAll(
              cookiesToSet: {
                name: string;
                value: string;
                options?: CookieOptions;
              }[],
            ) {
              cookiesToSet.forEach(({ name, value }) => req.cookies.set(name, value));
              response = NextResponse.next({ request: req });
              cookiesToSet.forEach(({ name, value, options }) => {
                if (options) response.cookies.set(name, value, options);
                else response.cookies.set(name, value);
              });
            },
          },
        });
        await supabase.auth.getUser();
      } catch (error) {
        // Auth refresh failures must not turn every page into a 500 response.
        console.error("Supabase middleware auth refresh failed", error);
      }
    }
  }

  const alias = /^\/([a-z]{2}[0-9])$/.exec(pathname)?.[1];
  const campaign = alias && resolveCampaignAlias(alias);
  if (campaign) {
    const destination = req.nextUrl.clone();
    destination.pathname = "/r/" + campaign;
    return NextResponse.rewrite(destination, { request: { headers: requestHeaders } });
  }

  const riwaRoute = pathname.match(/^\/(?:(ar|en)\/)?riwa([12])$/);
  if (riwaRoute) {
    const destination = req.nextUrl.clone();
    destination.pathname = `/${riwaRoute[1] ?? defaultLocale}/upcoming/riwa-${riwaRoute[2]}`;
    return NextResponse.rewrite(destination, { request: { headers: requestHeaders } });
  }

  // Admin URLs are deliberately not locale-prefixed.
  if (isAdminPath || hasLocale || pathname === "/doha_pdf" || pathname === "/invite" || pathname.startsWith("/r/") || (pathname === "/doha" || pathname.startsWith("/doha/"))) return response;

  const redirectUrl = req.nextUrl.clone();
  redirectUrl.pathname = "/" + defaultLocale + (pathname === "/" ? "" : pathname);
  const redirectResponse = NextResponse.redirect(redirectUrl);
  response.cookies.getAll().forEach((cookie) => redirectResponse.cookies.set(cookie));
  return redirectResponse;
}

export const config = {
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
