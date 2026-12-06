import { NextRequest, NextResponse } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { defaultLocale, locales } from "@/lib/i18n";
import { documentPolicy, nonceHeader } from "@/lib/content-security-policy";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const nonce = btoa(crypto.randomUUID());
  const policy = documentPolicy(nonce);
  const policyHeader = process.env.AWAED_CSP_MODE === "enforce"
    ? "Content-Security-Policy"
    : "Content-Security-Policy-Report-Only";

  function documentResponse(destination?: URL) {
    const headers = new Headers(req.headers);
    headers.set(nonceHeader, nonce);
    // Next reads the request policy to nonce its own scripts in either response mode.
    headers.set("Content-Security-Policy", policy);
    headers.delete("Content-Security-Policy-Report-Only");
    const options = { request: { headers } };
    const document = destination ? NextResponse.rewrite(destination, options) : NextResponse.next(options);
    document.headers.set(policyHeader, policy);
    document.headers.set("Cache-Control", "private, no-store, max-age=0");
    return document;
  }

  // Supabase may return the recovery code to the configured Site URL.
  if (pathname === "/" && req.nextUrl.searchParams.has("code")) {
    const callback = req.nextUrl.clone();
    callback.pathname = "/admin/auth/recovery";
    return documentResponse(callback);
  }
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");
  const hasLocale = locales.some(
    (locale) => pathname === "/" + locale || pathname.startsWith("/" + locale + "/"),
  );

  let response = documentResponse();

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
              response = documentResponse();
              cookiesToSet.forEach(({ name, value, options }) => {
                if (options) response.cookies.set(name, value, options);
                else response.cookies.set(name, value);
              });
            },
          },
        });
        await supabase.auth.getUser();
      } catch {
        // Auth refresh failures must not turn every page into a 500 response.
        console.error("Supabase middleware auth refresh failed");
      }
    }
  }

  const riwaRoute = pathname.match(/^\/(?:(ar|en)\/)?riwa([12])$/);
  if (riwaRoute) {
    const destination = req.nextUrl.clone();
    destination.pathname = `/${riwaRoute[1] ?? defaultLocale}/upcoming/riwa-${riwaRoute[2]}`;
    return documentResponse(destination);
  }

  // Admin URLs are deliberately not locale-prefixed.
  if (isAdminPath || hasLocale || pathname === "/invite" || (pathname === "/doha" || pathname.startsWith("/doha/"))) return response;

  const redirectUrl = req.nextUrl.clone();
  redirectUrl.pathname = "/" + defaultLocale + (pathname === "/" ? "" : pathname);
  const redirectResponse = NextResponse.redirect(redirectUrl);
  response.cookies.getAll().forEach((cookie) => redirectResponse.cookies.set(cookie));
  return redirectResponse;
}

export const config = {
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
