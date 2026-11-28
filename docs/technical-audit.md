# Technical Audit — Real Estate Masterplan

Audit date: 2026-11-28  
Scope: supplied `real-estate-masterplan.zip` source tree (22 files)

## Executive summary

The supplied project is a Next.js 15 / React 19 / TypeScript / Tailwind CSS 4 prototype. It contains a bilingual Arabic/English shell, a homepage, a masterplan route, and an SVG schematic with 24 explicitly labeled demo plots. It is a useful starting point, but it is not yet a complete real-estate platform and must not be represented as launch-ready.

## Existing implementation

- App Router locale routes: `/ar`, `/en`, `/ar/masterplan`, `/en/masterplan`.
- Arabic is the default locale; `middleware.ts` redirects unprefixed page paths.
- The locale layout sets the document language and direction.
- The SVG map renders plot geometry with status colors/patterns, keyboard selection, and focus styling.
- The masterplan viewer supports plot selection, status filtering, and a details panel.
- `data/demo-plots.ts` defines 24 sample plots across four blocks.
- Arabic and English copy is centralized in `lib/dictionaries.ts`.

## Findings and gaps

### Critical for launch

1. **No real project data or source plan:** all 24 plots, areas, statuses, and geometry are explicitly demo values. No CAD, PDF, or production SVG plan was supplied.
2. **No persistence layer:** no Supabase client, schema/migration, database access layer, or storage integration exists.
3. **No authentication or authorization:** no admin route, login flow, session handling, or role-based access control exists.
4. **No inquiry workflow:** no inquiry/booking form, validation, rate limiting, spam protection, or secure inquiry storage exists.
5. **Incomplete information architecture:** only homepage and masterplan page exist. Project details, amenities, gallery, contact/inquiry pages, and admin dashboard are absent.

### Interactive map gaps

- The current map is a schematic SVG, not a georeferenced or supplied CAD/PDF/SVG plan.
- Pan/zoom controls and plot-number search are absent.
- Plot details appear in a side panel on wide screens and below the map on smaller screens; no dedicated bottom-sheet behavior exists.
- The homepage map is intentionally static; only the masterplan page wires plot selection.
- Plot geometry is represented by rectangles; irregular boundaries and imported plan layers are not supported yet.

### Engineering and quality gaps

- No test framework or test files are present.
- No `package-lock.json` or other dependency lockfile is included.
- No API routes or server actions exist.
- No deployment configuration is included.
- `next/font/google` may require network access during a clean build, depending on the build environment.
- `.gitignore` previously ignored only `.env*.local`; it is now hardened to ignore all `.env*` files while allowing `.env.example`.

## Validation performed

- Extracted and enumerated the supplied archive: 22 project files.
- Read the application routes, components, dictionaries, demo data, middleware, TypeScript configuration, Next.js configuration, and package manifest.
- Confirmed Node.js `v22.16.0`, npm `10.9.2`, and globally available TypeScript `5.8.3`.
- Attempted `npm install --no-audit --no-fund`; it did not complete within the available execution window.
- Ran global `tsc --noEmit`; it cannot provide a valid project typecheck because dependencies and React/Next.js type declarations are not installed. Reported missing-module/JSX-type errors are therefore environment/dependency errors, not verified source defects.
- A production Next.js build could not be run because dependencies could not be installed.

## Recommended implementation sequence

1. Complete the interactive map experience and define a plan-import adapter so demo geometry can later be replaced with real SVG/CAD-derived geometry.
2. Build remaining public pages and responsive navigation using only verified project facts.
3. Add Supabase schema, server-only client access, Row Level Security policies, and admin authentication.
4. Add inquiry submission, validation, anti-abuse controls, and admin inquiry management.
5. Add automated tests, accessibility checks, responsive QA, and production build validation.
6. Integrate real plot data, project content, approved assets, and contact details before launch readiness review.

## Required inputs before production data integration

- Actual project name, developer/company name, and approved bilingual descriptions.
- Actual site plan file (prefer vector PDF/SVG or source CAD export) and plot/block identifiers.
- Verified plot areas, statuses, and prices (or explicit policy to show prices on request).
- Project location, amenities, approved photography, handover facts, and official contact channels.
- Supabase project credentials supplied through deployment environment variables, never committed to source control.
- Admin users and the intended authorization model.
