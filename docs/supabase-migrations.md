# Supabase migration guide

Apply schema changes deliberately; a GitHub commit does not change the connected Supabase database.

## Initial setup
1. Create a Supabase project and open **SQL Editor**.
2. Run `supabase/schema.sql` once to create the base tables, indexes, RLS policies, triggers, and storage bucket.
3. Confirm the tables `profiles`, `plots`, `inquiries`, and `project_content` exist and RLS is enabled.
4. Configure the application with the Supabase project URL and publishable/anon key. Never use a service-role key in browser or app environment variables.

## Incremental migrations
1. Review each ordered SQL file under `supabase/migrations/` before applying it.
2. Run the migration in the SQL Editor against the intended project.
3. Check the query result for errors.
4. Verify the recorded version in `public.schema_migrations`.
5. Keep a backup/export before production schema changes.

### 20261128 — inquiry email normalization
This migration adds a `NOT VALID` check constraint requiring newly inserted or updated inquiry email values to be lowercase, trimmed, and shaped like an email address. Existing rows are not scanned or rejected by this constraint until an administrator explicitly validates it. The application already normalizes submitted email addresses to lowercase.

Do not run `VALIDATE CONSTRAINT` until existing records have been reviewed and any legacy values corrected.

### 20261128 — function execution privileges
Restricts direct client execution of `SECURITY DEFINER` trigger helpers. The authenticated role retains execute permission on `public.is_admin()` because row-level security policies use it; anonymous users cannot call it directly. Trigger-only functions are not executable directly by API roles.

### 20261128 — admin audit logs
Creates an admin-readable audit table and triggers. Plot updates record only the changed business fields; inquiry updates record only status transitions. The log deliberately excludes names, email addresses, phone numbers, and message bodies.

### 20261128 — plot geometry validation and version history
Adds a geometry version counter and an admin-readable history table. New or changed geometry must be a JSON object or null. When geometry changes, the prior geometry and version are retained with the actor and timestamp. This migration does not alter the existing SVG map or the 24 demo plot source records.

### Property media bucket and upload policy
The current property-media upload flow uses the `project-media` Storage bucket. The application accepts JPEG, PNG, and WebP images up to 8 MiB per file, with a maximum of 30 gallery images per property. Property objects use the `properties/{propertyId}/` key prefix, and administrator-only Storage policies govern writes and deletes. Apply the matching current SQL migration before testing uploads or removals. Do not use the legacy `waleed-masterplan/` prefix or the former 10 MiB / AVIF instructions. Existing objects are not moved automatically; review bucket contents before applying any path-changing migration.

### 20261130 — security and foreign-key index hardening

This migration revokes direct API execution of the trigger-only `SECURITY DEFINER` functions `public.rls_auto_enable()` and `public.validate_and_version_plot_geometry()`. Their registered event/row triggers continue to invoke them; anonymous and authenticated clients do not need direct execution rights. Fresh projects may omit the optional RLS event helper, so the migration checks for its presence.

It also adds indexes for the foreign-key columns `admin_audit_logs.actor_id`, `inquiries.plot_id`, `plot_geometry_versions.changed_by`, and `project_content.updated_by`.

The migration conditionally reconciles the custom ledger entry for `20261129_restrict_profile_role_writes` only when the current policy catalog shows the expected read-only profile policy and no authenticated profile write policy. It then records its own version. Review the live schema and take a backup before manually applying it. A GitHub commit does not apply this migration to Supabase.

### 20261130115333 — migration ledger access

Enables RLS and removes Data API access to the migration ledger. It is applied to the dedicated Awaed preview project.

## Rollback
For the email constraint migration, rollback only if needed:
```sql
alter table public.inquiries
  drop constraint if exists inquiries_email_normalized_check;

delete from public.schema_migrations
where version = '20261128_quality_constraints';
```
This rollback removes the constraint and ledger entry; it does not alter inquiry records.

## Operational safeguards
- Apply migrations to staging before production whenever staging exists.
- Do not disable RLS to make an application feature work.
- Never paste credentials, access tokens, or service-role keys into GitHub issues or chat.
- Record the project, date, operator, migration version, and outcome in the deployment log.


### Inquiry rate-limit integration

Production uses Upstash Redis as a shared rate-limit store. The dedicated Cloudflare preview uses a SQLite-backed Durable Object as described in the [preview deployment guide](cloudflare-deployment-readiness.md). Configure these server-only environment variables in the hosting provider (never prefix them with `NEXT_PUBLIC_`):

- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

The inquiry action applies an atomic Redis increment with a one-hour expiry and allows up to five submissions per client address per window. The address is SHA-256 hashed before it is used as the Redis key; the raw address is not written to Redis. When the store is configured but unavailable, inquiry submission fails closed with the generic form error.

If either variable is missing, inquiry submissions fail closed in a production build. Configure both values before any production release. Confirm that the hosting proxy overwrites `x-real-ip` or `x-forwarded-for`; do not trust visitor-supplied forwarding headers on a deployment that does not normalize them.

### RLS regression tests

Run `supabase test db` after applying the base schema and ordered migrations. The pgTAP files under `supabase/tests/` check that RLS is enabled and that key policy definitions preserve the intended anonymous/admin access boundaries. These are policy-catalog contract checks; they do not replace role/JWT execution tests against a staging database.


### Admin login rate limiting

In production, the admin sign-in action also uses the shared Upstash Redis store. It permits up to five sign-in attempts per client address in a 15-minute window, using a separate hashed-address key namespace from public inquiries. If Redis is configured but unavailable, sign-in fails closed and displays a temporary-unavailability message. If the Upstash variables are absent, this protection is inactive; configure both server-only variables before production. The current counter includes all sign-in attempts, including successful attempts, and expires automatically after the window.
