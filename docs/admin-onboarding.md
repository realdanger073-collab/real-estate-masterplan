# Admin onboarding checklist

Use this checklist after the Supabase project has been configured.

## Create and authorize the administrator
- [ ] Confirm the Supabase project URL and publishable/anon key are configured in the deployment environment.
- [ ] Create the administrator's account in Supabase Authentication.
- [ ] Copy the Auth user UUID from the Supabase dashboard.
- [ ] Promote only the intended account:
  ```sql
  update public.profiles
  set role = 'admin'
  where id = '<AUTH_USER_UUID>';
  ```
- [ ] Verify exactly one intended profile was updated and its role is `admin`.
- [ ] Sign in at `/admin/login` and confirm the dashboard opens.
- [ ] Sign out and confirm the session is closed.

## Before managing real data
- [ ] Confirm the approved plot schedule and authoritative masterplan have been supplied.
- [ ] Confirm plot numbers, blocks, areas, prices, and publication approval with the project owner.
- [ ] Keep demo records unchanged; they are illustrative and protected from editing/deletion.
- [ ] Publish only verified real records.
- [ ] Submit a test inquiry and verify it appears in the admin dashboard.
- [ ] Verify CSV export is accessible only to an authenticated administrator.

## Access hygiene
- Use an individual administrator account; do not share credentials.
- Remove admin role promptly when access is no longer required:
  `update public.profiles set role = 'viewer' where id = '<AUTH_USER_UUID>';`
- Never store service-role keys in the browser or repository.
- Recheck admin membership periodically.
## Password recovery on preview

Use **نسيت كلمة المرور؟** on the admin sign-in page. Open the email in the same browser that requested it so Supabase can validate the PKCE verifier. Configure the dedicated Supabase project Site URL to the preview origin and allow the exact URL `https://awaed-real-estate-preview.realdanger073.workers.dev/admin/auth/recovery`. Keep the default recovery template’s confirmation link. The Site URL root also handles a recovery code if Supabase falls back to it.

The app verifies the admin profile, allows up to five recovery requests per address per 15 minutes separately from sign-in, and signs out after a successful password change. GitHub Actions creates a server-only signing key for each preview deployment. A new deployment invalidates any active ten-minute password-entry window.

## Admin workspace

- Open `/admin` for exact Supabase counts. The property metrics exclude demo records, and query failures display an unavailable state.
- The sidebar links to separate URLs for property records, map boundaries, media, content, inquiries, company details, and audit history.
- The map workspace uses the existing public map for visual reference. It saves approved geometry and its revision history for real parcels. The existing public map continues to show the source artwork.
- Inquiry search and pagination run in Supabase across the full result set. CSV export keeps the existing status filter and 1,000-row limit.
- Run `npm run test:e2e:admin` for desktop and mobile browser checks using a local Supabase fixture. This command does not access the preview or production databases.
