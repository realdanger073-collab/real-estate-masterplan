# Production smoke-test checklist

Run after a deployment is marked **Ready** and before announcing the site.

## Public routes
- [ ] Open `/ar` and `/en`; confirm correct language and text direction.
- [ ] Open each locale's project and masterplan pages.
- [ ] Confirm page titles, canonical URLs, sitemap, and robots output match the approved production domain.
- [ ] Confirm unknown routes show the localized not-found page.
- [ ] Confirm the health endpoint returns a successful response without environment details.

## Masterplan integrity
- [ ] Confirm the 24 demo records and schematic geometry are unchanged until authoritative data is approved.
- [ ] Confirm demo status is clearly labeled and never presented as real availability.
- [ ] Test search, filters, plot selection, zoom, reset, pointer drag, and keyboard interaction.
- [ ] Check mobile layout and reduced-motion behavior.

## Inquiry flow
- [ ] Submit a valid test inquiry and verify the success message.
- [ ] Submit invalid email, short name, and short message; confirm errors are shown.
- [ ] Confirm the honeypot does not create a stored inquiry.
- [ ] Verify the new inquiry is visible only to an authorized administrator.

## Administration and security
- [ ] Confirm unauthenticated users are redirected from admin routes.
- [ ] Confirm authenticated non-admin users are denied.
- [ ] Confirm an admin can update inquiry status and export CSV.
- [ ] Confirm CSV is private/no-store and formula-like values are neutralized.
- [ ] Confirm demo plot records cannot be edited or deleted.
- [ ] Check browser console and server logs for unexpected errors.

Record test date, deployment URL, commit SHA, tester, and failures. Do not mark the release accepted while critical checks fail.
