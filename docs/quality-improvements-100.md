# Quality improvement backlog — 100 items

This backlog tracks the 100-step quality pass for Waleed Masterplan. Items are marked complete only after implementation.

## SEO and discoverability
- [x] 01. Add locale-aware canonical metadata.
- [x] 02. Add Arabic/English hreflang alternates.
- [x] 03. Add Open Graph metadata.
- [x] 04. Add Twitter summary metadata.
- [x] 05. Add XML sitemap for public locale routes.
- [x] 06. Add robots.txt policy excluding admin and API paths.
- [x] 07. Add verified favicon and app icons.
- [x] 08. Add JSON-LD only for verified project facts.
- [x] 09. Add page-specific metadata for project and masterplan.
- [ ] 10. Verify canonical URLs against the final production domain.

## Inquiry form and lead quality
- [x] 11. Normalize visitor names.
- [x] 12. Normalize email addresses.
- [x] 13. Normalize line endings in inquiry messages.
- [x] 14. Validate phone characters on the server.
- [x] 15. Reject control characters in name/message.
- [x] 16. Improve autocomplete and input hints.
- [x] 17. Associate privacy note with form fields.
- [x] 18. Add per-field validation feedback.
- [x] 19. Add inquiry submission timing checks.
- [x] 20. Add a safe rate-limiting strategy when a shared store is configured.
- [x] 21. Add optional plot reference to inquiry submission.
- [x] 22. Add a clear success confirmation focus target.
- [x] 23. Add accessible character limits for long messages.
- [x] 24. Add export filtering by inquiry status.
- [x] 25. Add inquiry pagination.

## Admin dashboard
- [x] 26. Add published real-plot count.
- [x] 27. Add protected demo-plot count.
- [x] 28. Preserve unrelated filters during searches.
- [x] 29. Protect demo plot records in server actions.
- [x] 30. Show Riyadh-local timestamps.
- [x] 31. Harden CSV formula handling.
- [x] 32. Add no-store and content security response headers to CSV export.
- [x] 33. Add pagination for plot records.
- [x] 34. Add pagination for inquiry records.
- [x] 35. Add CSV export result summary.
- [x] 36. Add inquiry details view.
- [x] 37. Add copy-email action.
- [x] 38. Add copy-phone action.
- [x] 39. Add inquiry status badges with text.
- [x] 40. Add confirmation step for destructive actions.
- [x] 41. Add bulk inquiry status updates.
- [x] 42. Add plot duplicate detection messaging.
- [x] 43. Add explicit publish/unpublish confirmation.
- [x] 44. Add admin dashboard navigation landmarks.
- [x] 45. Add admin empty-state actions.

## Plot data and masterplan integrity
- [x] 46. Keep the 24 demo plots unchanged.
- [x] 47. Prevent demo plot edits in the UI.
- [x] 48. Prevent demo plot edits in server actions.
- [x] 49. Keep demo plot deletion blocked.
- [x] 50. Add a dedicated real-data import validator.
- [x] 51. Add duplicate plot/block import checks.
- [x] 52. Add plot status audit history.
- [x] 53. Add plot publish audit history.
- [x] 54. Add validation for geometry JSON.
- [x] 55. Add safe geometry versioning.
- [x] 56. Add map keyboard navigation improvements.
- [x] 57. Add map selection announcement improvements.
- [x] 58. Improve map pointer cleanup.
- [x] 59. Add map zoom level indicator.
- [x] 60. Add reset-view state announcement.

## Database and security
- [x] 61. Add updated_at database triggers.
- [x] 62. Add migration version tracking.
- [x] 63. Add SQL constraints for normalized email shape.
- [x] 64. Add inquiry update audit log.
- [x] 65. Add plot update audit log.
- [x] 66. Add storage upload size policy guidance.
- [x] 67. Restrict media storage paths by project key.
- [x] 68. Add explicit admin-only policy tests.
- [x] 69. Add anon access policy tests.
- [x] 70. Add database backup/restore runbook.

## Performance and reliability
- [x] 71. Add loading states for route transitions where needed.
- [x] 72. Add not-found page in Arabic and English.
- [x] 73. Add error boundary for public routes.
- [x] 74. Add error boundary for admin routes.
- [x] 75. Add safe logging for inquiry failures.
- [x] 76. Add health-check endpoint without exposing secrets.
- [x] 77. Add dependency update policy.
- [x] 78. Add lockfile verification.
- [x] 79. Add image optimization policy.
- [x] 80. Add static route smoke tests.

## Accessibility and UX
- [x] 81. Add explicit accessible labels to plot search.
- [x] 82. Associate map search with map region.
- [x] 83. Add a named group for map controls.
- [x] 84. Add telephone input mode.
- [x] 85. Improve name and email autocomplete behavior.
- [x] 86. Add skip-to-content link.
- [x] 87. Verify contrast for every status color.
- [x] 88. Add focus management after inquiry submission.
- [x] 89. Add reduced-motion coverage for all transitions.
- [ ] 90. Verify full keyboard-only inquiry flow.

## Documentation and release readiness
- [x] 91. Add deployment environment checklist.
- [x] 92. Add Supabase migration application guide.
- [x] 93. Add admin onboarding checklist.
- [x] 94. Add verified domain configuration notes.
- [x] 95. Add production smoke-test checklist.
- [x] 96. Add rollback instructions.
- [x] 97. Add security incident contact procedure.
- [x] 98. Add accessibility test checklist.
- [x] 99. Add real-data acceptance checklist.
- [x] 100. Run and record typecheck, build, and end-to-end verification.


## Progress note
The latest code batch adds pagination to the admin plot and inquiry lists (inquiries remain bounded to the latest 100 loaded records), status-filtered CSV export, inquiry status counts, inquiry-form character count and focus management, and database audit triggers for plot changes and inquiry status transitions. Additional Supabase migrations apply media size/type/path restrictions, with backup and storage-policy runbooks.
The latest UX and operations batch adds a localized live zoom indicator for the map, preserves keyboard plot activation and selection announcements, and adds production smoke-test, rollback, security incident, accessibility, and real-data acceptance runbooks. The backlog remains in progress; unimplemented items stay unchecked.
The latest maintenance batch also adds a migration ledger, a forward-looking normalized-email database constraint, and operational guides for applying Supabase migrations and onboarding administrators. Four additional checklist items are now complete; remaining items are still open.
The checklist is a staged backlog, not a claim that all 100 items are complete. The map geometry and all 24 demo plot records remain unchanged. No production deployment has been performed.


The latest import-safety batch adds a validation-only CSV checker (required fields, numeric constraints, status/boolean values, JSON geometry syntax, row shape, and duplicate block/plot pairs), duplicate detection in admin create/update actions, and inquiry failure logs that contain only an error code and no visitor-submitted personal data. Inquiry success focus and the message character limit are also recorded as complete.


The latest administration and release-readiness batch adds inquiry detail disclosure, copy-email/copy-phone controls, text-labeled status badges, delete confirmation, admin section navigation landmarks, contextual empty-state actions, and an admin loading skeleton. Reduced-motion preferences now cover interface transitions and animations. Added route smoke-check tooling plus dependency, image, RLS test-matrix, and pending-domain configuration policies. Automated checks have been authored but not executed in this repository environment.

The admin plot form now asks for explicit confirmation when publishing or unpublishing a real plot. Lockfile verification remains open because no npm, pnpm, Yarn, or Bun lockfile is currently present in the branch; dependency installation and build checks must wait until the project adopts and commits its package-manager lockfile.

The admin dashboard now displays recent audit entries for plot changes and inquiry status transitions. A separate migration validates plot geometry as an object (or null) and stores the previous geometry with version, actor, and timestamp whenever geometry changes. This database migration must be applied separately in Supabase; committing it does not apply it to the live database.

The status token contrast calculation is documented in `docs/status-color-contrast-review.md`; all three status fills exceed 4.5:1 against white, and map status also has pattern and text distinctions. This is a token-level check rather than a full-page visual audit.

The inquiry dashboard now supports bulk status changes for selected records, capped at 100 IDs per request and protected by the same server-side admin check. A migration trigger syntax review also split geometry insert validation from geometry update versioning for PostgreSQL compatibility.

The inquiry form now returns field-specific validation messages with `aria-invalid` and associated descriptions, and checks a minimum form-completion time as a weak bot-speed signal. The timing check is not rate limiting and can be bypassed; a shared persistent store is still required for robust abuse controls. The form timestamp resets after a successful submission.


The latest security and UX batch adds returned-row verification to plot updates, surfaces audit-log query failures in the admin dashboard, and moves keyboard focus to the rendered plot-details heading before scrolling it into view on smaller screens. A pgTAP baseline now asserts that RLS is enabled on profiles, plots, inquiries, and admin audit logs, with a separate policy-verification runbook describing the required anon/non-admin/admin access tests. The RLS baseline and role-scoped policy tests have not yet been executed; persistent shared rate limiting also remains open.


The latest security batch adds an Upstash Redis-backed atomic inquiry limiter (five submissions per client address per one-hour window), hashes the address before using it as a Redis key, and fails closed if the configured store is unavailable. The two server-only Upstash environment variables must be configured before production; without them the form remains available but the limiter is inactive. Added pgTAP policy-contract checks for anonymous inquiry access, admin-only inquiry operations, published non-demo plot reads, profile boundaries, and audit-log writes. These tests have not been run against Supabase; role/JWT behavior still requires staging verification. Inquiry validation now assigns disallowed control-character errors to the correct field, and copy-contact feedback is announced to assistive technology.


The latest admin hardening batch adds server-side UUID, plot-label, and database numeric-range validation; fails safely when duplicate-check queries cannot be completed; adds accessible pending announcements and visible keyboard focus to admin actions; fixes the add-plot empty-state anchor; and labels bulk inquiry checkboxes for assistive technology. The pgTAP policy-contract suite now covers anonymous inquiry restrictions and admin-gated inquiry/profile operations, with 15 catalog/grant assertions. Items 68–69 are implemented as test coverage, but the suite has not been executed against a Supabase database and does not replace JWT-scoped runtime RLS tests.


The latest branding pass adds a project-specific SVG favicon and references it from the Arabic and English route metadata. This completes item 07; raster app icons remain optional and are not claimed as implemented.


The structured-data pass adds a locale-aware WebSite JSON-LD object using only the existing verified brand name and localized meta description; it intentionally omits unverified address, coordinates, pricing, and project facts. Inquiry submissions now accept an optional plot UUID via the `plotId` query parameter, re-check that the referenced record exists and is both published and non-demo on the server, then store the verified `plot_id`; absent references remain null. The production origin is now centralized behind `NEXT_PUBLIC_SITE_URL` and documented, but the final custom domain remains unconfirmed. No lockfile has been generated, and keyboard-only/browser plus typecheck/build/E2E verification remain unexecuted.

The final production-domain verification (item 10) is intentionally deferred at the project owner's request. Keep it unchecked until the production hostname is confirmed; this does not block work on the other outstanding checks.

A dedicated keyboard-only inquiry acceptance procedure is now documented in `docs/keyboard-only-inquiry-verification.md`, covering Arabic/English, desktop/narrow viewports, validation focus, pending state, and success announcements. Item 90 remains unchecked until the procedure is executed in a real browser and its results are recorded.

The repository now standardizes on Node.js 20 and npm 10.8.2 (`.nvmrc`, `packageManager`, and `engines`), and the README/dependency policy document initial lockfile generation and subsequent `npm ci` usage. Item 78 remains open until `package-lock.json` is generated by npm and committed; no dependency tree was fabricated. Typecheck/build and browser E2E checks are still pending execution in a configured runtime.

A GitHub Actions workflow (`.github/workflows/validate.yml`) now runs npm dependency installation, TypeScript checking, production build, and HTTP route smoke tests on pushes to the maintenance branch and on pull requests to main. The workflow uses placeholder public Supabase values and does not test live Supabase authorization or perform deployment. Instructions for viewing the run from an iPhone are in `docs/github-actions-validation.md`. Item 100 remains unchecked until a real workflow run succeeds; item 78 remains open until the generated npm lockfile is reviewed and committed.

CI verification result: GitHub Actions run `46163144480` on commit `f0e4345e970a7246d77094aa9890645a66e6d939` completed successfully. Node.js 20/npm 10.8.2 setup, dependency installation, TypeScript check, production build, and production-server route smoke test all passed. This is recorded as successful CI validation, but item 100 remains unchecked because a full browser end-to-end inquiry flow has not been executed; item 90 also remains open pending real keyboard-only browser verification. Item 78 remains open until a generated npm lockfile is committed.

The route smoke test has been strengthened to assert expected HTTP statuses for Arabic/English home and masterplan/project routes, admin login, robots.txt, sitemap.xml, and the web manifest; it also validates the health endpoint JSON contract and confirms localized URLs are present in the sitemap. GitHub Actions run `46163443126` on commit `ef3319dfa50a310b8d3294af668790939549a8ea` passed dependency installation, TypeScript check, production build, and all expanded route smoke assertions. This remains HTTP-level verification, not browser E2E or keyboard-only verification.


CI verification result: GitHub Actions run `46163944523` completed successfully after correcting the mobile Playwright project to use Chromium and updating the Arabic inquiry-field locator. The run passed dependency installation, TypeScript check, Chromium installation, bilingual inquiry browser tests, production build, and production-server route smoke tests. This closes item 100. Item 90 remains open because the automated inquiry checks do not establish completion of the documented full keyboard-only acceptance procedure. Items 10 and 78 also remain open pending final production-domain confirmation and committed npm lockfile verification.


The repository now contains an npm v3 `package-lock.json`, generated by npm 10.8.2 in GitHub Actions and committed to the maintenance branch. The workflow now uses `npm ci` against that committed lockfile before typechecking and browser/build validation. The lockfile install and TypeScript check passed in run `46164353411`; remaining steps in that run are still in progress at the time of this note. The bilingual keyboard test now starts at the document beginning, activates the skip link, and tabs through the page to the inquiry form rather than programmatically focusing the first field. Manual full-flow keyboard acceptance (including a successful inquiry submission) remains pending.


Latest CI run `46164444205` on commit `b60820bd6466da63d115062368a563fd8053bc55` passed npm lockfile generation/commit, `npm ci`, TypeScript check, Chromium installation, and bilingual inquiry browser tests. The updated Playwright test starts at the document beginning, activates the skip link, and navigates to and through the form by keyboard. Production build and route smoke tests were still running when this note was recorded. Item 90 remains open because this automated coverage does not yet prove the complete manual acceptance flow, including a valid persisted inquiry and a real keyboard-only pass across the full page.
