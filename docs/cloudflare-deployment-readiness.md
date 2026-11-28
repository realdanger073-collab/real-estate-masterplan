# Cloudflare deployment readiness

## Current state

- OpenNext Cloudflare build: verified in GitHub Actions.
- Local Wrangler Worker smoke test: verified.
- No Worker has been deployed from this repository.
- Existing hosting is unchanged.
- Supabase production credentials and the canonical production site URL must be configured before deployment.

## Required GitHub repository secrets

Add these under **Settings → Secrets and variables → Actions → New repository secret**:

| Secret | Purpose |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | Cloudflare API token with permission to edit Workers Scripts for the target account |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account ID |
| `NEXT_PUBLIC_SUPABASE_URL` | Production Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase publishable/anon key (never the service-role key) |
| `NEXT_PUBLIC_SITE_URL` | Canonical production origin, HTTPS only, e.g. `https://example.com` |

Do not place secret values in source code, issues, or chat messages.

## Deployment gate

The workflow `.github/workflows/deploy-cloudflare.yml` is manual-only. It requires the operator to choose **yes** for `confirm_deployment`; choosing **no** performs no deployment. It also uses the GitHub environment `cloudflare-production` so environment protection/reviewer approval can be enabled in repository settings.

## Before first production deployment

1. Confirm the canonical domain and DNS plan.
2. Confirm the Supabase project URL and publishable key; apply the pending Supabase migrations and verify Storage policies.
3. Add the repository secrets above.
4. Configure environment protection for `cloudflare-production`.
5. Run the manual deployment workflow only after explicit owner approval.
6. Test the deployed Worker, admin sign-in, CRUD, image upload/delete, inquiries, Arabic/English pages, and sitemap.
7. Keep the existing host available until the Cloudflare deployment passes acceptance testing.

## Notes

- Cloudflare account connection is available to this workspace, but no Worker script existed in the account at the time this checklist was prepared.
- The deployment workflow has not been run.
