# Dependency maintenance policy

- This repository standardizes on npm 10.8.2 and Node.js 20 (`.nvmrc`; `packageManager` and `engines` in `package.json`).
- Generate the initial lockfile with `npm install` in a Node.js 20 / npm 10.8.2 environment, review and commit `package-lock.json`, then use `npm ci` for clean installs.
- Keep the npm lockfile committed and use the package manager/version selected by the repository.
- Do not update framework, React, Supabase, or build-tool major versions as part of routine maintenance.
- Review release notes, security advisories, peer-dependency compatibility, and Node.js support before upgrades.
- Apply security patches in a dedicated branch; inspect the diff and run `npm ci`, `npm run typecheck`, `npm run build`, and route smoke checks.
- Never use floating install commands in production CI. CI should install from the committed lockfile.
- Record the tested Node.js and package-manager versions in the release record.
- Do not commit credentials, local environment files, or generated build output.
