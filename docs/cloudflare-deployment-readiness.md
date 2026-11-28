# Cloudflare preview deployment readiness

## Current state

- OpenNext Cloudflare build: verified in GitHub Actions.
- Local Wrangler Worker smoke test: verified.
- Cloudflare account workers.dev subdomain is active: `realdanger073.workers.dev`.
- No Awaed Worker has been deployed yet.
- Existing hosting is unchanged.
- The account has no custom DNS zones attached, so this is a temporary preview only.

## Preview URL

The configured Worker name and workers.dev subdomain produce:

`https://awaed-real-estate.realdanger073.workers.dev`

This URL will become available after the manually triggered preview deployment succeeds.

## Required GitHub repository secrets

Add these under **Settings → Secrets and variables → Actions → New repository secret**:

| Secret | Purpose |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | Cloudflare API token scoped to this account with **Workers Scripts: Edit** permission |
| `NEXT_PUBLIC_SUPABASE_URL` | Existing Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase publishable/anon key; never use the service-role key |

The Cloudflare account ID and preview site URL are already configured in the workflow; they do not need to be entered as secrets.

Do not place secret values in source code, issues, or chat messages.

## Preview deployment gate

The workflow `.github/workflows/deploy-cloudflare.yml` is manual-only and uses the GitHub environment `cloudflare-preview`. It requires choosing **yes** for `confirm_preview_deployment`; choosing **no** performs no deployment.

To run it after adding the secrets:
1. Open the repository's **Actions** tab.
2. Select **Deploy Awaed preview to Cloudflare**.
3. Choose **Run workflow** on branch `maintenance/admin-config-hardening`.
4. Choose **yes** for the confirmation input.

## Before production migration

1. Confirm the permanent company domain and DNS plan.
2. Apply pending Supabase migrations and verify Storage policies.
3. Test preview admin sign-in, CRUD, image upload/delete, inquiries, Arabic/English routes, and sitemap.
4. Configure the permanent domain and production environment separately.
5. Keep existing hosting available until acceptance testing passes.

## Notes

- No production deployment is configured or scheduled.
- The preview workflow does not disable or alter the current host.
