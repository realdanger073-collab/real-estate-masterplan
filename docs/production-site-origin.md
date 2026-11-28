# Production site origin

All canonical metadata, Open Graph URL bases, sitemap URLs, and robots sitemap/host values use `NEXT_PUBLIC_SITE_URL` through `lib/site-url.ts`.

Before production deployment:

1. Confirm the final domain in the hosting provider and DNS.
2. Set `NEXT_PUBLIC_SITE_URL` to the origin only, for example `https://www.example.com` (no path and no trailing slash).
3. Set the same value in the production build environment and redeploy.
4. Inspect `/ar`, `/en`, `/sitemap.xml`, and `/robots.txt`; verify every canonical and sitemap URL uses the confirmed domain.
5. Do not treat the fallback Vercel hostname as the final custom domain unless the project owner confirms it.

The repository currently retains the previously configured Vercel hostname as a fallback. The final production domain has not been independently confirmed, so checklist item 10 remains open until the owner supplies or confirms the domain and the deployed output is checked.
