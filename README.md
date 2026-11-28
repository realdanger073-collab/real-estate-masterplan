# Real Estate Masterplan (Next.js + TypeScript + Tailwind)

Bilingual (Arabic RTL / English) land-plot website with an interactive masterplan.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000  (redirects to /ar)
npm run typecheck
npm run build
```

Requires Node.js 24 and npm 10.8.2 (see `.nvmrc` and `packageManager` in `package.json`). Run `npm install` once to generate and commit `package-lock.json`; subsequent clean installs should use `npm ci`. Nothing is deployed or purchased by this project.

## What's here

| Path | Purpose |
| --- | --- |
| `app/[locale]/page.tsx` | Homepage |
| `app/[locale]/masterplan/page.tsx` | Interactive masterplan page |
| `components/MasterplanViewer.tsx` | Plot selection, status filter, details panel |
| `components/PlotMap.tsx` | SVG map (keyboard accessible, status patterns) |
| `data/demo-plots.ts` | **Demo plot data (not real)** |
| `lib/dictionaries.ts` | All Arabic and English text |
| `middleware.ts` | Refreshes Supabase auth cookies and redirects `/` to the default language (`ar`) |
| `app/admin/login/page.tsx` | Administrator sign-in (`/admin/login`) |
| `app/admin/page.tsx` | Protected plot and inquiry dashboard (`/admin`) |

## Demo data and placeholders

- Everything in `data/demo-plots.ts` is sample data: 24 plots, areas, statuses and the schematic layout. It is labeled "Demo data" in the UI.
- Prices are `null`, so the UI shows "Price on request". No prices were invented.
- The public-facing content is being prepared for the Awaed / عوائد real-estate brand. Only owner-approved company facts, property details, prices, contact details, and media should be published; unknown facts must remain unpublished rather than being invented.

## Replacing demo data

1. Keep the `Plot` shape in `data/demo-plots.ts` and replace the generated list with the real plots (id, label, block, status, area, price or `null`).
2. Replace the schematic rectangles with real plot outlines (SVG paths) from the site plan, or overlay the plots on the real plan image.
3. Remove `isDemo` and the `DemoBadge` usages once the data is real.

## Validating real plot CSV data

Before importing an approved plot schedule, run the validation-only checker:

```bash
npm run validate:plots -- ./path/to/plots.csv
```

Required CSV headers: `block_number,plot_number,area_m2`. Optional headers: `price,status,is_published,geometry`. The checker validates numeric ranges, allowed statuses, boolean publication values, JSON geometry syntax, row widths, and duplicate block/plot pairs. It does not connect to Supabase, import records, or change the 24 demo plots. Use UTF-8 CSV; quote fields containing commas, quotes, or line breaks.

## Notes

- Layout uses Tailwind logical utilities, and `<html dir>` follows the language, so Arabic mirrors correctly.
- Status is shown by color, a pattern (dots = reserved, stripes = sold) and a text label.


## Phase 2 — Interactive map improvements

- Added plot-number/block search to the masterplan viewer.
- Added pointer-based drag panning (mouse, pen and touch).
- Added wheel zoom centered around the pointer.
- Added zoom-in, zoom-out and reset-view controls.
- Kept plot data explicitly marked as demo data; the map geometry remains schematic.
- Added Arabic and English labels for the new map controls and search UI.

The current SVG is still a schematic 24-plot placeholder. Replace the geometry and plot records with surveyed/CAD-derived data when the authoritative masterplan is supplied. No real prices, location, project facts, or availability have been invented.


## Phase 3 — Supabase and administration foundation

### What is included
- Supabase SSR browser/server clients using the public anon key only.
- Auth cookie refresh in middleware when Supabase environment variables are configured.
- `/admin/login` sign-in page and `/admin` protected dashboard.
- Admin role check against `public.profiles`; authenticated users without `role='admin'` are denied.
- Server actions for plot create/update/delete and inquiry status updates, with server-side validation and admin checks.
- Public inquiry form on the home page, with server-side validation.
- SQL schema for profiles, plots, inquiries, project content, indexes, RLS policies, and project-media storage bucket.
- Baseline security response headers and stricter environment-file ignore rules.

### Supabase setup (required before runtime testing)
1. Create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL Editor.
3. Add the project's Project URL and anon/publishable key to a local `.env.local` using `.env.example` as the template. Never add a service-role key to this application.
4. Create an administrator account in Supabase Authentication.
5. Copy that user's Auth UUID and promote the profile using the SQL Editor:
   `update public.profiles set role = 'admin' where id = '<AUTH_USER_UUID>';`
6. Add real plot data only after receiving the approved masterplan and verified plot schedule. Set `is_published=true` only for records approved for public display.
7. Upload public project imagery to the `project-media` bucket. Storage writes are restricted to admins.

### Security notes
- RLS is enabled on every application table in the schema.
- Anonymous visitors can only read published, non-demo plots and insert inquiries.
- Only admin profiles can mutate plots, read/update inquiries, manage project content, and write storage objects.
- The app does not use or expose the Supabase service-role key.
- The current 24-plot SVG remains local demo content and is not automatically inserted into Supabase.
- No real project prices, details, or plot statuses have been fabricated.

### Current limitations
- Supabase is not connected until the owner supplies/configures project credentials.
- Plot geometry is stored as JSONB to support future CAD/SVG conversion; the current interactive SVG is still a schematic renderer.
- Admin dashboard includes property image upload/removal, property listing fields, services and offers management, and company/contact/social profile editing. These features require the corresponding Supabase migrations and storage policies to be applied before runtime use.
- End-to-end, production build, and live RLS tests require configured Supabase credentials and installed npm dependencies.


## Validation and maintenance commands

- `npm run validate:plots -- ./plots.csv` — validate an approved plot CSV without importing it.
- `npm run smoke:routes` — check public and admin route HTTP availability against localhost; set `SMOKE_BASE_URL` to test another environment.

## Operations guides

- `docs/supabase-migrations.md` — initial setup, incremental migration procedure, and rollback for the email-normalization migration.
- `docs/admin-onboarding.md` — creating, authorizing, and safely managing administrator access.
- `docs/release-checklist.md` — pre-release checks and production readiness.
- `docs/production-smoke-tests.md` — post-deployment verification.
- `docs/rollback-runbook.md` — application and database rollback guidance.
- `docs/security-incident-runbook.md` — incident containment and recovery.
- `docs/accessibility-checklist.md` — manual accessibility verification.
- `docs/real-data-acceptance.md` — approval gates before replacing demo data.
- `docs/database-backup-restore.md` — database recovery procedure.
- `docs/storage-media-policy.md` — upload limits, allowed image types, and object path convention.
- `docs/dependency-maintenance.md` — dependency update and lockfile policy.
- `docs/image-optimization-policy.md` — image performance and accessibility policy.
- `docs/policy-test-matrix.md` — Supabase RLS verification matrix.
- `docs/domain-configuration.md` — final domain verification steps.

## Current project status

- The interactive map and its 24 illustrative demo plots are intentionally preserved. They are not authoritative sales data.
- Public pages include property listings/details, services, offers, and company/contact information in Arabic and English; company profile fields are editable from the admin dashboard after database setup.
- The inquiry form validates submissions on the server and uses a honeypot field to reduce automated spam.
- The admin dashboard supports plot management and inquiry status updates after Supabase is configured and an account is assigned the `admin` role.
- A successful GitHub commit does not mean the change is live. Confirm the corresponding Vercel deployment has a **Ready** status before testing production.

## Al Riyadh Plan, Jeddah — map preview

- The interactive map background now uses OpenStreetMap tiles centered on an approximate reference coordinate published for a property in Al Riyadh Plan (184/ج/س), Jeddah.
- This is a geographic context preview, not an official subdivision-plan export. Tile coverage and the selected center point do not establish the plan boundary.
- The 24 colored plot overlays are still illustrative demo records; they are not the actual parcel geometry or numbering for plan 184/ج/س.
- Before representing the actual subdivision, replace those overlays with parcel polygons exported from Jeddah Municipality's geographic explorer or supplied in an approved GIS/CAD file.
- OpenStreetMap attribution is displayed beneath the map.

## Demo plot status styling

- The 24 sample plots retain their existing IDs, status assignments, areas, and prices; only the illustrative parcel dimensions and visual treatment were adjusted.
- Available plots use green, reserved plots use amber with a dotted overlay, and sold plots use red with a diagonal stripe overlay. Status is also exposed as text in the plot details and legend.
- These colors and statuses are randomly illustrative sample values, not live sales or inventory information.

## Map interaction and demo inventory refinements

- Added a small drag threshold so a pan gesture does not accidentally select a plot; the map now shows grab/grabbing cursor feedback.
- Improved plot number legibility with a subtle text outline and stronger parcel boundaries.
- Added per-status counts to the map legend for a quicker inventory overview.
- The map status colors remain green (available), amber (reserved), and red (sold); all 24 statuses are illustrative demo values.
- These are source changes only. Run typecheck, production build, and browser interaction checks before treating the map as verified.

## Masterplan search and map resilience

- Added a localized clear-search-and-filters action for empty search/filter results in Arabic and English.
- Added a neutral map background underneath external map tiles so the map does not appear blank while tiles load or if a tile is unavailable.
- Search/filter reset clears the query, status filter, and selected plot together.


## Recent map usability refinements

- Localized map zoom-group labeling and OpenStreetMap/demo-overlay attribution in Arabic and English.
- Search matching now uses the active interface locale for consistent case normalization.
- Added double-click zoom centered on the pointer location, alongside wheel zoom and the visible zoom controls.
- Plot prices now include the explicitly labeled currency unit (SAR / ر.س) when a real record contains a price; demo prices remain unset.


## Inquiry and map interaction accessibility

- Server-returned field validation now moves keyboard focus to the first invalid inquiry field; general submission outcomes remain announced through the feedback region.
- Inquiry forms expose their pending state with `aria-busy`, and invalid fields receive a visible error border plus a keyboard-visible focus treatment.
- The masterplan now explains drag panning, wheel/double-click zoom, and view reset controls in both supported languages.
- OpenStreetMap tile coordinates are precomputed once for the fixed illustrative preview rather than recalculated on every map interaction render.


## Administration integrity refinements

- Single inquiry status changes now verify that the target row was actually updated; missing or inaccessible records return an explicit server-side failure.
- Bulk inquiry status changes verify that every distinct requested ID was updated, rather than treating a partial update as success.
- Plot deletion verifies that a non-demo record was actually deleted; missing records and protected demo rows are reported as failures.
- Map attribution and the illustrative-overlay disclaimer are localized with the active Arabic/English interface language.
