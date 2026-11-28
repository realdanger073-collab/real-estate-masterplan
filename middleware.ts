import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { defaultLocale, locales } from "@/lib/i18n";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");
  const hasLocale = locales.some(
    (locale) => pathname === \`/\${locale}\` || pathname.startsWith(\`/\${locale}/\`),
  );

  let response = NextResponse.next({ request: req });

  // Refresh Supabase auth cookies when configured. No service-role key is used.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (url && key) {
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll(
          cookiesToSet: {
            name: string;
            value: string;
            options?: Parameters<typeof response.cookies.set>[2];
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
  }

  // Admin URLs are deliberately not locale-prefixed.
  if (isAdminPath || hasLocale) return response;

  const redirectUrl = req.nextUrl.clone();
  redirectUrl.pathname = \`/\${defaultLocale}\${pathname === "/" ? "" : pathname}\`;
  const redirectResponse = NextResponse.redirect(redirectUrl);
  response.cookies.getAll().forEach((cookie) => redirectResponse.cookies.set(cookie));
  return redirectResponse;
}

export const config = {
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
