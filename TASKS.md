# Current execution queue — Awaed

Work branch: feature/visual-refinement. Local worktree: C:\Users\HP\Documents\ChatGPT\Awaed-unified-preview. Do not switch a dirty worktree; use a separate worktree if necessary.

## Batch 1 — responsive design and local tools

- [ ] Check git status, origin and branch; preserve local changes.
- [ ] Review docs/ui-ux-skill-setup.md; verify upstream package/version before installing UI/UX Pro Max for Codex. Inspect generated files. Verify discovery. Check Python availability.
- [ ] Verify Node 24/npm 10.8.2, existing dependencies and Playwright; install missing tools only. Run Lighthouse locally. Report CPU/RAM/GPU and Ollama suitability; no model download until selected.
- [ ] Run npm run typecheck.
- [ ] Run npx playwright test tests/e2e/responsive-layout.spec.ts --project=chromium-desktop. Matrix: 320,390,768,1024,1366,1920,2560,3440,3840 widths; routes /ar,/en,/ar/properties,/doha. Inspect screenshots, not just overflow assertions.
- [ ] Fix only verified layout defects in components/Header.tsx, Footer.tsx, LuxuryHero.tsx, LanguageSwitcher.tsx, ParcelFacts.tsx, DohaResidentialExplorer.tsx, app/globals.css, app/layout.tsx, app/[locale]/page.tsx, app/doha/page.tsx or directly implicated files. Preserve map geometry and approved imagery. Verify navigation at laptop widths, RTL/LTR, keyboard, logo proportions, readable prices and no horizontal overflow.
- [ ] Run targeted regression tests, then npm run test:e2e and npm run test:e2e:admin using isolated/local configuration; run npm run build:cloudflare without deployment.
- [ ] Save screenshots and concise test report outside tracked source unless requested. Report actual pass/fail, changed files and blockers. Commit reviewed changes to the feature branch only.

Acceptance: all nine viewport checks pass, screenshots reviewed, no clipping or distorted branding, no security/data regressions. Do not claim visual approval from automated checks alone. Stop before merge/deploy and return results for review.

## Deferred
All other project work awaits a separate assignment. No broad audit, analytics publication, database changes, or production launch in this batch.
