# Release and deployment checklist

## Before a production release
- [ ] Confirm the production domain and update `metadataBase`, sitemap and robots URLs.
- [ ] Confirm Supabase project URL and public anon/publishable key are configured in the deployment environment.
- [ ] Confirm the `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` server-only variables are configured; verify inquiry and admin-login rate limiting against the configured Redis store.
- [ ] Confirm the `project-media` bucket and current property media Storage policies are applied; test an image upload and deletion using an administrator account.
- [ ] Confirm no service-role key is exposed to the browser or committed to Git.
- [ ] Apply reviewed SQL changes in the intended Supabase project.
- [ ] Confirm the first administrator has `profiles.role = 'admin'`.
- [ ] Confirm public RLS can read only published, non-demo plots.
- [ ] Confirm demo plot records and the 24-plot schematic are unchanged.
- [ ] Confirm inquiry form submissions are stored and visible to administrators.
- [ ] Confirm CSV export requires an administrator session.
- [ ] Confirm /api/health returns only a basic liveness status.
- [ ] Run `npm run typecheck`.
- [ ] Run `npm run build`.
- [ ] Test Arabic RTL and English LTR on mobile and desktop.
- [ ] Test keyboard-only navigation and visible focus.
- [ ] Test sitemap.xml and robots.txt on the final domain.
- [ ] Verify the deployment is Ready before announcing the site update.

## Release constraints
- Do not publish unverified project facts, prices, locations, contact details or plot statuses.
- Do not replace the illustrative map until the approved surveyed masterplan is supplied.
- Do not merge maintenance changes into `main` without reviewing the branch diff.
- A successful GitHub commit is not proof of a successful production deployment.
