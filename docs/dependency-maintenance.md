# Dependency maintenance policy

- Keep the package manager lockfile committed and use the package manager/version selected by the repository.
- Do not update framework, React, Supabase, or build-tool major versions as part of routine maintenance.
- Review release notes, security advisories, peer-dependency compatibility, and Node.js support before upgrades.
- Apply security patches in a dedicated branch; inspect the diff and run `npm ci`, `npm run typecheck`, `npm run build`, and route smoke checks.
- Never use floating install commands in production CI. CI should install from the committed lockfile.
- Record the tested Node.js and package-manager versions in the release record.
- Do not commit credentials, local environment files, or generated build output.
