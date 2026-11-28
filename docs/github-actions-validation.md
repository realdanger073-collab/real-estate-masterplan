# Automated validation with GitHub Actions

The workflow `.github/workflows/validate.yml` runs on pushes to `main` and `maintenance/**`, pull requests targeting `main`, and manual dispatch.

## Checks performed

1. Sets up Node.js 20 and npm 10.8.2.
2. Installs dependencies with `npm install --no-audit --no-fund`.
3. Runs `npm run typecheck`.
4. Runs `npm run build`.
5. Starts the production server and runs `npm run smoke:routes` against it.

The workflow uses placeholder Supabase public environment values only so the build can compile without production credentials. It does not connect to a real Supabase project, test live authentication/RLS, or submit an inquiry. It does not deploy the site or modify the production database.

## How to view results on iPhone

1. Open the repository on GitHub.
2. Open the **Actions** tab.
3. Select **Project validation**.
4. Open the latest run for branch `maintenance/admin-config-hardening`.
5. Open the **Typecheck, build, and route smoke test** job to inspect each step and any failure logs.

A green check means these automated checks passed for that commit only. It is not a substitute for browser keyboard testing or live Supabase authorization tests.

## Lockfile note

The repository currently does not contain `package-lock.json`. The workflow uses `npm install` so it can run before the first lockfile is committed. Once the generated lockfile is reviewed and committed, change the install step to `npm ci` and enable npm dependency caching.
