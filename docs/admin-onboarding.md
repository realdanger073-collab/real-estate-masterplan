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
