# Current execution queue — Awaed

Work branch: feature/visual-refinement. Local worktree: C:\Users\HP\Documents\ChatGPT\Awaed-visual-refinement. Do not switch a dirty worktree; use a separate worktree if necessary.

## Batch 1 — responsive design and local tools

- [x] Check git status, origin and branch; preserve local changes.
- [ ] Review docs/ui-ux-skill-setup.md; verify upstream package/version before installing UI/UX Pro Max for Codex. Inspect generated files. Verify discovery. Check Python availability.
- [x] Verify Node 24/npm 10.8.2, existing dependencies and Playwright; install missing tools only. Run Lighthouse locally. Report CPU/RAM/GPU and Ollama suitability; no model download until selected.
- [x] Run npm run typecheck.
- [x] Run npx playwright test tests/e2e/responsive-layout.spec.ts --project=chromium-desktop. Matrix: 320,390,768,1024,1366,1920,2560,3440,3840 widths; routes /ar,/en,/ar/properties,/doha. Inspect screenshots, not just overflow assertions.
- [x] Fix only verified layout defects in components/Header.tsx, Footer.tsx, LuxuryHero.tsx, LanguageSwitcher.tsx, ParcelFacts.tsx, DohaResidentialExplorer.tsx, app/globals.css, app/layout.tsx, app/[locale]/page.tsx, app/doha/page.tsx or directly implicated files. Preserve map geometry and approved imagery. Verify navigation at laptop widths, RTL/LTR, keyboard, logo proportions, readable prices and no horizontal overflow.
- [x] Run targeted regression tests, then npm run test:e2e and npm run test:e2e:admin using isolated/local configuration; run npm run build:cloudflare without deployment.
- [x] Save screenshots and concise test report outside tracked source unless requested. Report actual pass/fail, changed files and blockers. Commit reviewed changes to the feature branch only.

Acceptance: all nine viewport checks pass, screenshots reviewed, no clipping or distorted branding, no security/data regressions. Do not claim visual approval from automated checks alone. Stop before merge/deploy and return results for review.

## Batch 1 verification

- العمل في مساحة منفصلة من الفرع المطلوب. بقيت التعديلات السابقة في مساحة الصيانة.
- ثُبّت UI/UX Pro Max CLI 2.15.0 محليًا بعد مطابقة وسم المصدر مع npm. روجعت الملفات المولدة في .agents وشُغّل البحث عبر Python 3.13.17. تأكيد ظهور المهارة داخل Codex يتطلب إعادة فتح المشروع في جلسة جديدة.
- Node 24.23.0 وnpm 10.8.2 وPlaywright 1.65.1. نتيجة Lighthouse للتطوير المحلي على /ar هي 68 للأداء و97 لإمكانية الوصول و100 لأفضل الممارسات و92 للسيو. الجهاز Intel Core 5 120U مع Intel Graphics وذاكرة 8 GB تقريبًا. يناسب تجربة نموذج Ollama صغير مضغوط على المعالج. لم يُنزّل نموذج.
- نجحت المقاسات التسعة في chromium-desktop وراجعت 36 لقطة. نجح فحص التنقل بلوحة المفاتيح واتجاها RTL وLTR. روجع سعر العقار التجريبي من خدمة الاختبار عند عرضَي 320 و1366.
- نجحت حزمة الاختبارات العامة بـ31 اختبارًا، وتخطّت 9 حالات من المصفوفة مخصصة لمشروع سطح المكتب. نجح فحص المسارات بعد ربط الخدمة المحلية المعزولة.
- نجح 38 من 40 اختبار إدارة في التشغيل الكامل. نجحت الحالتان المتبقيتان عند إعادة تشغيل اختبار الدوحة بعد ضبط محدد السعر على بنية العرض الحالية.
- نجح بناء Next.js وبناء OpenNext لبيئة preview محليًا. ظهرت تحذيرات توافق Windows وإعداد keep_secrets واعتماد Supabase في Edge وحزمة JavaScript المولّدة.
- اللقطات والسجلات في C:\Users\HP\Documents\ChatGPT\Awaed-visual-results خارج ملفات المصدر.

## Deferred
All other project work awaits a separate assignment. No broad audit, analytics publication, database changes, or production launch in this batch.
