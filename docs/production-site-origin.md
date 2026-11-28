# Production site origin

All canonical metadata, Open Graph URL bases, sitemap URLs, and robots sitemap/host values use `NEXT_PUBLIC_SITE_URL` through `lib/site-url.ts`.

Before production deployment:

1. Confirm the final domain in the hosting provider and DNS.
2. Set `NEXT_PUBLIC_SITE_URL` to the origin only, for example `https://www.example.com` (no path, query, fragment, or trailing slash).
3. Set the same value in the production build environment and redeploy.
4. Inspect `/ar`, `/en`, `/sitemap.xml`, and `/robots.txt`; verify every canonical and sitemap URL uses the confirmed domain.
5. The production build now fails if `NEXT_PUBLIC_SITE_URL` is missing or malformed. This prevents publishing canonical URLs that point to an unconfirmed fallback hostname.

The final production domain has not been independently confirmed. Do not invent one or use a preview URL as the canonical production domain.
