# Current execution queue — Awaed

> **قرار التشغيل الأحدث — 13 ديسمبر 2026:** عوايد موقع مؤسسي لتسويق المشاريع التي تتولى الشركة تسويقها، دون تسجيل معلنين خارجيين أو نشر ذاتي للغير. الاستضافة السعودية ونفاذ والربط وترخيص المنصة مسار مستقبلي وفق قرار المالك، مع بقاء حسم التصنيف والالتزامات النظامية الحالية شرطًا مستقلًا. لا إعفاء مفترض، وتبقى تراخيص النشاط والإعلان وحماية البيانات وفق انطباقها. المرجع: [خارطة التشغيل والتطوير](docs/awaed-v10/corporate-operational-roadmap.md).


## عوايد V10

- أولوية العمل الحالية عطل Cloudflare في المعاينة والتحقق من تعديل الدوحة. [سجل المعالجة](docs/awaed-v10/critical-prelaunch.md).

- الفرع `integration/awaed-v10-master-launch`. مرجع العمل الجاري ونتائج الفحوص في [سجل تقدم V10](AWAED_V10_PROGRESS.md)، والقرارات والمتطلبات في [سجل المشروع](AWAED_MASTER_PROJECT_REGISTER.md).
- تجمّدت المعاينة على V10.2 بعد مقارنة V10.3. مرجع قرار القبول هو [محضر القبول](AWAED_FINAL_ACCEPTANCE.md). الإغلاق الجاري للحسابات الاختبارية، قبول المبيعات والاستعادة، الأجهزة الفعلية، والأدلة النظامية.

## التحديث البصري العام

- فرع العمل `design/awaed-visual-refresh`، مع دمج آخر تحديثات المعاينة لرسائل العملاء والفوتر.
- أُنجز نموذج رِواء 1 وجرى تعميم واجهة الصور ونظام التنقل والعناوين والأزرار على الصفحات العامة. قرار التصميم في `docs/public-design-system.md`.
- عُزلت ثلاثة مرفقات هندسية للبشاير من ملفات المعرض العام. حُفظت نسخ العرض في أرشيف المراجعة المحلي خارج مسار النشر.
- تُستكمل نتائج المقارنة والاختبار في تقرير المراجعة البصرية. مسار النشر المصرح به هو عامل Cloudflare Preview المعزول.

Work branch: feature/visual-refinement. Local worktree: C:\Users\HP\Documents\ChatGPT\Awaed-visual-refinement. Do not switch a dirty worktree; use a separate worktree if necessary.

## Batch 1 — responsive design and local tools

- [x] Check git status, origin and branch; preserve local changes.
- [x] Review docs/ui-ux-skill-setup.md; verify upstream package/version before installing UI/UX Pro Max for Codex. Inspect generated files. Verify discovery. Check Python availability.
- [x] Verify Node 24/npm 10.8.2, existing dependencies and Playwright; install missing tools only. Run Lighthouse locally. Report CPU/RAM/GPU and Ollama suitability; no model download until selected.
- [x] Run npm run typecheck.
- [x] Run npx playwright test tests/e2e/responsive-layout.spec.ts --project=chromium-desktop. Matrix: 320,390,768,1024,1366,1920,2560,3440,3840 widths; routes /ar,/en,/ar/properties,/doha. Inspect screenshots, not just overflow assertions.
- [x] Fix only verified layout defects in components/Header.tsx, Footer.tsx, LuxuryHero.tsx, LanguageSwitcher.tsx, ParcelFacts.tsx, DohaResidentialExplorer.tsx, app/globals.css, app/layout.tsx, app/[locale]/page.tsx, app/doha/page.tsx or directly implicated files. Preserve map geometry and approved imagery. Verify navigation at laptop widths, RTL/LTR, keyboard, logo proportions, readable prices and no horizontal overflow.
- [x] Run targeted regression tests, then npm run test:e2e and npm run test:e2e:admin using isolated/local configuration; run npm run build:cloudflare without deployment.
- [x] Save screenshots and concise test report outside tracked source unless requested. Report actual pass/fail, changed files and blockers. Commit reviewed changes to the feature branch only.

Acceptance: all nine viewport checks pass, screenshots reviewed, no clipping or distorted branding, no security/data regressions. Do not claim visual approval from automated checks alone. Stop before merge/deploy and return results for review.

## Batch 1 verification

- العمل في مساحة منفصلة من الفرع المطلوب. بقيت التعديلات السابقة في مساحة الصيانة.
- ثُبّت UI/UX Pro Max CLI 2.15.0 محليًا بعد مطابقة وسم المصدر مع npm. روجعت الملفات المولدة في .agents وشُغّل البحث عبر Python 3.13.17. أكد Codex اكتشاف المهارة وتمكينها على مستوى المستودع بعد فتح جلسة App Server جديدة وإعادة مسح المهارات.
- Node 24.23.0 وnpm 10.8.2 وPlaywright 1.65.1. نتيجة Lighthouse للتطوير المحلي على /ar هي 68 للأداء و97 لإمكانية الوصول و100 لأفضل الممارسات و92 للسيو. الجهاز Intel Core 5 120U مع Intel Graphics وذاكرة 8 GB تقريبًا. يناسب تجربة نموذج Ollama صغير مضغوط على المعالج. لم يُنزّل نموذج.
- نجحت المقاسات التسعة في chromium-desktop وراجعت 36 لقطة. نجح فحص التنقل بلوحة المفاتيح واتجاها RTL وLTR. روجع سعر العقار التجريبي من خدمة الاختبار عند عرضَي 320 و1366.
- نجحت حزمة الاختبارات العامة بـ31 اختبارًا، وتخطّت 9 حالات من المصفوفة مخصصة لمشروع سطح المكتب. نجح فحص المسارات بعد ربط الخدمة المحلية المعزولة.
- نجح 38 من 40 اختبار إدارة في التشغيل الكامل. نجحت الحالتان المتبقيتان عند إعادة تشغيل اختبار الدوحة بعد ضبط محدد السعر على بنية العرض الحالية.
- نجح بناء Next.js وبناء OpenNext لبيئة preview محليًا. ظهرت تحذيرات توافق Windows وإعداد keep_secrets واعتماد Supabase في Edge وحزمة JavaScript المولّدة.
- اللقطات والسجلات في C:\Users\HP\Documents\ChatGPT\Awaed-visual-results خارج ملفات المصدر.

## Lighthouse follow-up

- أكّد App Server اكتشاف `ui-ux-pro-max` وتمكينها بنطاق المستودع بعد إعادة فتح مساحة العمل في جلسة محلية جديدة وإعادة المسح. أكّد `uipro --version` الإصدار 2.15.0.
- سُجّلت نتيجة 68 على خادم التطوير. بلغ حجب الخيط الرئيسي 1,560 ms، وبلغ حجم ملف JavaScript الرئيسي للتطوير نحو 1.76 MB. أُجريت المقارنة التالية على `next start` محليًا باستخدام Lighthouse 13.7.0 بمحاكاة الجوال، ثلاث جولات لكل لغة قبل التعديل وثلاث بعدها.
- استُخدمت نسخة أصغر من شعار عوايد نفسه في رأس الصفحات العامة، وصورة الغلاف المتوسطة الموجودة مسبقًا للفيديو. بقيت أبعاد العرض وملف الفيديو والتحكم بالتشغيل كما هي.

| المسار | وسيط الأداء قبل ← بعد | وسيط LCP قبل ← بعد | وسيط البيانات المنقولة قبل ← بعد |
| --- | --- | --- | --- |
| /ar | 95 ← 95 | 2.94 ← 2.93 ثانية | 1,184 ← 947 KiB |
| /en | 95 ← 96 | 2.94 ← 2.86 ثانية | 1,085 ← 849 KiB |

- نجح TypeScript وبناء Cloudflare المحلي بإعداد preview. نجح 27 اختبارًا من المجموعة المتأثرة على نسخة الإنتاج المحلية، مع 9 حالات مصفوفة مخصصة لسطح المكتب. شملت الفحوص تشغيل الفيديو وإغلاقه والتنقل والاستفسارات والمقاسات التسعة.
- تراوحت نتائج الجولات الست بعد التعديل من 93 إلى 96. بقي وسيط CLS عند صفر للمسارين. تُحفظ تقارير JSON والسجلات خارج المستودع في مجلد Awaed-visual-results.

## المرحلة الثانية

- [x] قراءة مواصفات تجربة المشاريع وموعد الافتتاح من فرع المواصفات، ومراجعة المرجعين بصريًا مع استخدام UI/UX Pro Max 2.15.0.
- [x] تقديم عوايد العقارية في الصفحة الرئيسية وعناوين البحث، وترتيب عروض المشاريع. البشاير لتأجير المحلات وذهبان لبيع المشروع.
- [x] إضافة مساري /riwa1 و/riwa2 بالعربية ونظيريهما بالإنجليزية، مع تعريف مستقل ونموذج رغبة شراء لكل مشروع. بقيت الروابط القديمة عاملة.
- [x] إضافة تنقل الأقسام المشترك إلى صفحات المشاريع، والحفاظ على هندسة مخطط الدوحة وألوانه ووظائفه الحالية.
- [x] توحيد موعد الافتتاح في إعلان الموقع والعداد والدعوة وPDF ونص المشاركة. العمل يوميًا من 5 إلى 9 مساءً بتوقيت السعودية خلال 15–17 ديسمبر 2026.
- [ ] استكمال مواد رواء بعد تسلّم الصور والفيديوهات والبروشورات المعتمدة وملفات CAD، والتحقق من CRS ومعرّفات القطع قبل إتاحة الأرقام أو المخططات أو المخزون. الأعداد وأرقام المخططات الواردة في المواصفات أولية.
- [ ] استكمال التحرير الشامل للواجهات القديمة ولوحة الإدارة ونصوص عروض الأسعار وملفات PDF، والتحسينات الجديدة لأدوات المخطط بعد مراجعة هندسية وبصرية. لم تُراجع النسخ المنشورة من الدعوات السابقة.

### نتائج التحقق

- نجح TypeScript وبناء Next.js وOpenNext بإعداد preview محليًا. نجح 35 اختبارًا عامًا، وتخطّت نسخة الجوال 9 حالات مصفوفة مخصصة لسطح المكتب. روجعت لقطات الهوية والتنقل وصفحات المشاريع.
- نجحت ثماني حالات إدارية مستهدفة على الحاسوب والجوال. تمت إعادة فحص PDF للدعوة بعد تحديث الصياغة، ونجح اختبار فشل تسجيل الرغبة ثم إعادة المحاولة على /riwa2 في الحالتين باستخدام بيانات محلية معزولة.
- Lighthouse المحلي (الأداء/إمكانية الوصول): /ar بلغ 89/97 في البناء النهائي، و92/97 في جولتين قبل تحرير عناوين البحث. /en بلغ 97/97، /doha بلغ 93/96، و/riwa1 و/riwa2 بلغا 100/100 في قياس الجولة الأساسية. يبقى تثبيت 90+ على العربية مفتوحًا. التقارير واللقطات في Awaed-visual-results خارج المستودع.

## متابعة المرحلة الثانية

- [x] إنشاء صفحتي البشاير وذهبان بالعربية والإنجليزية، وربطهما بالصفحة الرئيسية وخريطة الموقع ونماذج الاستفسار بسياق مختلف لكل محطة.
- [x] ترجمة إعلان الافتتاح والعداد وعناوين البحث وروابط اللغة، وتقييد موعد اللقاء إلى 17:00–20:59 بتوقيت السعودية في معاينة الدعوة وPDF ونص المشاركة.
- [x] تحسين أدوات المخطط المرسوم بالتحريك عبر لوحة المفاتيح ومسح التصفية وتوضيح حالة عدم وجود نتائج. نُقلت أدوات تصفية الخريطة الجغرافية إلى أسفلها لترك مساحة الرسم خالية.
- [x] توحيد مصطلحات القطع والبلوكات ومراجعة رسائل الدعوة ونصوص عرض السعر ولوحة إعدادات الشركة. لم تُضف أي وسائط أو معارض جديدة، ويظل المعرض من اختصاص feature/project-gallery.
- [ ] استكمال المراجعة التحريرية الشاملة لبقية شاشات الإدارة والنصوص المحفوظة في قواعد البيانات. نصوص عروض السعر والدعوات الداخلية الحالية عربية، ولم تُضف واجهة إدارة إنجليزية جديدة.
- [x] التحقق النهائي. نجح TypeScript وNext.js وOpenNext محليًا بإعداد preview. نجح 37 اختبارًا عامًا وتخطّت نسخة الجوال 9 حالات مخصصة لسطح المكتب. نجحت إعادة فحص المسارات الجديدة بست حالات، ونجح 16 اختبار إدارة مستهدف وإعادة فحص الدعوة في حالتين بعد التعديل الأخير.
- [x] اختبار 34 مسارًا مع خدمة Supabase محلية معزولة وببيانات مشروع منشور تجريبية. تحقّق من تحويل الزائر إلى تسجيل الدخول وسياسة robots وخريطة الموقع وروابط اللغات وعدم تغيير حواجز الصلاحيات في عرض السعر والدعوة. لا تعد هذه الفحوص تدقيقًا أمنيًا شاملًا.
- [x] فحص العرض في تسعة مقاسات للمصفوفة العامة وللمحطتين والإعلان بكلتا اللغتين. روجعت اللقطات المتجاوبة، وحُفظت خارج المستودع.
- [x] Lighthouse 13.7.0 محليًا على نسخة الإنتاج. بعد تأجيل رسم بعض الأقسام البعيدة وتحميل غلاف فيديو المعرض عند الاقتراب منه، حققت الرئيسية العربية 91–93 للأداء في ثلاث جولات و97 لإمكانية الوصول. الرئيسية الإنجليزية 95/97، والدوحة 93/96، ورواء 1 ورواء 2 والمحطتان 100/100، والإعلان 99/100 باللغتين. الأرقام نتائج مختبرية محلية، والسجلات في Awaed-visual-results.

## Deferred
All other project work awaits a separate assignment. No broad audit, analytics publication, database changes, or production launch in this batch.

## متابعة طلب صاحب المشروع — التواصل والواجهة (4 ديسمبر 2026)

- [x] تقليص القائمة العلوية إلى الرئيسية والمشاريع والمخطط العام والخدمات باللغتين. بقية الصفحات تبقى متاحة من روابط الموقع.
- [x] تعديل عنوان الدوحة هيلز وتصغير فيديو المعرض مع الإبقاء على تحكم التشغيل وملء الشاشة.
- [x] ربط أزرار استفسارات الخدمات بالمبيعات على الرقم المعتمد المنتهي 4411 وإلزام الاسم والجوال قبل فتح واتساب. تستخدم الاستفسارات سجل inquiries ورغبات الشراء والشراكات سجل customer_requests.
- [x] عرض أرقام التواصل المعتمدة في التذييل مع خيارات اتصال أو واتساب؛ إضافة ملف CSV خاص بسجل العملاء الموحد، من المصادر الأصلية دون تكرار التخزين.
- [ ] تشغيل الاختبارات المستهدفة وإثبات حفظ السجل قبل التحويل وفشل التحويل عند تعذر الحفظ.
- [ ] اعتماد وتطبيق migration whatsapp_inquiry_optional_email على Supabase المعاينة فقط بعد موافقة صريحة؛ يجب تطبيقه قبل نشر التعديلات كي تعمل استفسارات واتساب بدون بريد. لا تغيير للإنتاج.

## Real project photography — 2026-12-05
- [x] Exclude renderings and project banners from curated public still-image galleries and covers. Preserve source assets and videos. Use photo-free branded covers when verified site photos are unavailable.
- [ ] Verify preview deployment and visual regression checks.

## Owner clarification — 2026-12-05
- Restore original future architecture images, videos, covers and media placement; exclude only the four Doha promotional signage mockups from the gallery.
- Use one purchase-interest section link on project pages and title embedded galleries by project name; keep the global gallery title and original media filters.

## Scroll reveal timing adjustment - 2026-12-05
- Slow reveal duration to 850ms and sibling stagger to 75ms at owner request; preserve all other behavior.

## Doha plan 722 GIS geometry - 2026-12-05
- Replace visual residential and facility boundaries using supplied 722 PARCEL LAND USE and 722 LANDSCAPE layers (EPSG:32637 to EPSG:4326, nine decimal places). Preserve commercial inventory, pricing, CAD streets and road dimensions, and database. Pending owner/survey review; preview only.

## استكمال المراجعة الهندسية المحلية — ٦ ديسمبر ٢٠٢٦

- [x] جرد الملاحق وفصل نطاق التصميم عن حدود الملكية وتجهيز بيانات المراجعة المتجهية للمحطتين ورِواء. بقيت هندسة الدوحة 722 ومجموعة العرض التجريبية في مساراتهما.
- [x] تحسين تكبير اللمس والتسميات وبطاقات التفاصيل وربط معاينة المخططات بالمخطط العام والإدارة المحلية. [تشغيل المراجعة المحلية](docs/engineering-review/local-review.md)
- [ ] اعتماد الإسناد والحدود المساحية، مطابقة سجل التأجير لمحطة البشائر، وتوفير مضلعات القطع الفردية لرِواء.

## التطوير النهائي للمخططات التفاعلية — ٦ ديسمبر ٢٠٢٦

- [x] اختبرنا مخطط البنسيان بالسحب والتقريب والتحديد والتصفية. طُبّقت أولوية الخريطة والتفاصيل والفلاتر المختصرة بهوية عوايد.
- [x] أضيف تبديل الخلفية الهندسية والصناعية داخل إطار MapLibre، مع إبقاء مثيل الخريطة وموضعها وحالة التصفية. جُهّزت صور Sentinel المحلية ونطاق ذهبان للمعاينة، مع رقمنة مرافق رِواء من اللوحات المرجعية.
- [ ] انتظار الإحداثيات المصححة من المهندس للبشاير وملفات AutoCAD لرِواء 1 ورِواء 2. يستمر العرض المتجهي بإحداثيات الرسم المحلية لهذه المشاريع. تحتاج عروض الطرق وأسماؤها إلى تحقق مستقل قبل اعتمادها.

- [x] استعادة مقاسات الإطارات وترتيب المخطط العام من 8b73ea5، ومطابقة صياغات الخرائط مع 4e33fb7 مع إبقاء التنبيهات المساحية والتجارية.


## دمج الهوية والتحكم في ظهور المشاريع

- [x] دمج المحتوى المعتمد بالعربية والإنجليزية من فرع مراجعة المحتوى فوق التسليم الهندسي `b10b7d1`. الترتيب الدوحة هيلز، رِواء 1، رِواء 2، ذهبان.
- [x] إخفاء البشاير افتراضيًا وإتاحة إظهاره من لوحة الإدارة دون حذف السجل. اختُبر إظهاره وإخفاؤه بخدمة محلية معزولة.
- [x] مراجعة العرض باستخدام UI/UX Pro Max وفحص اللقطات على الحاسوب والجوال والتابلت. بقيت ملفات هندسة المخططات والوسائط والترحيلات مطابقة للتسليم الهندسي.
- [x] نجاح فحص تبعيات الإنتاج وفحوص البيانات وكائني Durable Object وبناء Next.js وOpenNext. تأكد ربط المعاينة بكائني SQLite ووجود السجلات المعتمدة في مشروع Supabase المعزول بقراءة فقط.
- [x] نجاح 185 اختبارًا عامًا و102 اختبار إدارة على الكمبيوتر والجوال والتابلت. تخطّى Playwright 22 حالة وفق شروط المصفوفة.
- [x] نشر الالتزام `187afc1` على عامل المعاينة فقط باستخدام `--env preview`. نجح فحص 36 مسارًا بعد النشر وفحص الهوية والترتيب وإخفاء البشاير بكلتا اللغتين. [سجل النشر](https://github.com/realdanger073-collab/real-estate-masterplan/actions/runs/47701204321)


## إغلاق عوايد — المرحلة الثانية

- [x] جرد وظائف النسخة `187afc1` والإبقاء على إدارة القطع والمشاريع والنماذج والطلبات والمخزون، وعلى نطاق الصلاحيات القائم وهندسة المخططات.
- [x] استكمال صفحات البحث لسجلات العملاء والطلبات والعروض وربط العرض بمصدر العميل. إضافة صور القطع المسجلة وبيانات البريد الاختيارية إلى العرض وحفظ الإجمالي والنسب.
- [x] إعداد تتبع الاتصال وواتساب والطلبات المحفوظة خلف بوابة الموافقة والتفعيل، وإضافة إعداد روابط سناب شات وتيك توك دون افتراض حسابات. التحقق من استعادة كلمة المرور بخدمة محاكاة.
- [x] إتمام الاختبارات الشاملة قبل نشر النسخة على المعاينة.
- [ ] التحقق الخارجي من ملكية حسابات سناب شات وتيك توك وتلقي رسائل البريد واستلام المرفقات. يلزم حساب اختبار معتمد ومراجعة إعدادات Google قبل تفعيلها.

## استكمال الجاهزية الشاملة للإطلاق — 8 ديسمبر 2026 (`antigravity/awaed-review`)

- [x] إنشاء المستودع المستقل على الفرع `antigravity/awaed-review` انطلاقًا من `2aae07c` (`integration/awaed-unified-preview`) وتشغيل فحوص GitHub Actions الثلاثة (`Quality checks`، `Cloudflare compatibility`، `Project validation`) بنجاح دون تعديل الإنتاج أو `main`.
- [x] تعزيز رؤوس الأمان (CSP شاملة متوافقة مع Next.js وMapLibre والفيديوهات وGTM + HSTS مع `includeSubDomains`) لجميع النطاقات المؤمّنة عبر HTTPS، وإضافة بوابة التحقق بخطوتين للإدارة (`/admin/mfa` عبر TOTP مع دعم تفعيل `AWAED_REQUIRE_ADMIN_MFA=1`)، وحماية جميع وحدات مفاتيح الخادم بـ `server-only`.
- [x] اعتماد حساب Snapchat Ads «مسوق عقاري Self Service» (`50c0445c-4017-4829-a2ea-9a8e2d14b8ad`) حصريًا للتكامل والتقارير الإعلانية، وحذف حساب فهد المستبعد، مع الفصل التام عن حساب التواصل العام `@awaedreal` وعدم تشغيل أي حملة.
- [x] استكمال المراجعة التحريرية وتوحيد الهوية المعتمدة في صفحة الدوحة (`/doha`) وشاشات الإدارة وبوابة عروض الأسعار واستيراد GeoJSON والتكاملات الرقمية، مع الحفاظ الكامل على الأسعار المعتمدة (71 قطعة في الدوحة هيلز) والبيانات الهندسية (رِواء 1: 278 قطعة، رِواء 2: 404 قطع، ذهبان: بيع كامل المشروع) وإبقاء محطة البشاير مخفية افتراضيًا قابلة للإظهار من الإدارة، وفصل الموقع عن حفل الافتتاح.
- [x] معالجة أبعاد العرض والتناسب البصري على شاشات 4K / 75 بوصة (`3840×2160`) ومنع التكبير التلقائي لحقول الإدخال على الجوال، وتحسين الأداء عبر التخزين المؤقت للرسوم الهندسية الساكنة وتأجيل رسم الأقسام السفلية وعزل خطوط الخرائط الخارجية في اختبارات المتصفح.
- [ ] بوابات الاعتماد البشري قبل الإطلاق الرسمي: اعتماد المهندس النهائي لنقاط التحكم/CRS ومحاور الطرق، مطابقة الصكوك قبل البيع النهائي، اختبار العرض الفعلي على شاشة تلفزيون 75 بوصة، تسجيل عاملي MFA لحسابي الإدارة قبل تفعيل الإلزام، واعتماد وليد الصريح لنشر المعاينة ثم الإطلاق على `awaedreal.sa`.


## 2026-12-08 - Preview map legibility

- [x] Restore OpenFreeMap engineering context for both Riwa plans and other georeferenced drawings; preserve local-only architectural drawings.
- [x] Share locally rendered black parcel-number labels across Doha and Riwa; show areas separately at closer zoom; preserve source geometry, inventory and pricing.
- [x] Local targeted checks: 6/6 final number-label tests (desktop/mobile), 18 existing map tests, 64 data/Worker tests and TypeScript passed. Real OpenFreeMap style requests returned HTTP 200; local Riwa screenshots reviewed.
- [ ] Complete approved Preview deployment and verify live visual output; no production changes.


## 2026-12-08 - Preview map visual polish

- [x] Preserve Doha number style; reduce label collisions in dense Riwa layouts without changing parcel coordinates or approved inventory.
- [x] Use zoom-responsive screened sidewalk strokes and a shared engineering basemap palette. Keep unapproved reference sidewalks optional.
- [x] Improve Dhahban architectural labels, use only five source-numbered drive-through units, preserve local-only geometry.
- [x] Separate project overview label rectangles while keeping exact anchor positions and attribution visible.
- [x] TypeScript, 64 data/Worker tests, initial 14 browser checks and final 12 desktop/mobile targeted checks passed. Local Arabic screenshots inspected; desktop overview passed DOM collision checks but independent screenshot capture timed out.
- [ ] Verify official Preview deployment and live screenshots. No production change.

## 2026-12-08 - Google brand presentation

- [x] Use existing square brand PNG for favicon and Organization logo; link WebSite and Organization structured data and refine bilingual metadata.
- [x] TypeScript and targeted static checks passed; preserve preview indexing guard.
- [ ] Verify rendered Preview routes and deploy only the approved candidate; no production change.

- Next gate: verify the resumed Preview deployment, bounded load, hosted map and customer journey before any acceptance. Keep external approvals open.

- Hosted d51719f acceptance recorded. Bounded CPU-symptom tests, customer journey, maps and restricted performance pass. Keep live telemetry, physical devices, CRM operational acceptance, QA platform receipt and external approvals open; no production deployment.


## Doha plot contact and building system — 2026-12-16
- [x] Prepare direct primary sales WhatsApp links for Doha map cards without name/phone gate; keep separate inquiry form and consent-aware link tracking.
- [x] Display owner-specified building system per plot: 6 floors + annex for 1, 27, 29, 31, 33, 35, 37, 55; 4 floors + annex for the remaining Doha plots. Keep prices, status and GIS unchanged.
- [ ] Verify isolated regression checks and obtain explicit preview deployment approval.


## 16 ديسمبر — مربع تفضيلات الخصوصية المختصر

- [x] ضبط واجهة `components/WebsiteAnalytics.tsx` فقط: نص عربي/إنجليزي مختصر، ثلاث اختيارات متساوية، رابط السياسة، هوامش متجاوبة؛ دون تغيير منطق الموافقات أو مفاتيح التتبع أو بيانات العملاء.
- [x] نجح TypeScript على Node 24.24.0، واختبارا الموافقة والتتبع المعزولان، وأربعة اختبارات بصرية للعربية والإنجليزية على عرضَي 360 و1440 بكسل. روجعت اللقطات؛ ارتفاع المربع 179.5 و161.5 بكسل على الترتيب. لم تُغيّر معالجات الموافقة.
- [x] نُشر على المعاينة فقط بموافقة المالك بتاريخ 16 ديسمبر 04:53 بتوقيت جدة، commit `b30723a`، GitHub Actions `49695171246`، Cloudflare version `bcb76cab-1af4-4ea2-b78f-87a40c2eacfb` بنسبة 100%. نجحت المجموعات السحابية الست والبناء وفحص المسارات، والتحقق المباشر على المقاسات الأربعة (179.5/161.5 px) دون طلبات تتبع قبل الموافقة. إصدار الإنتاج `a4916c5f-0724-4e55-befd-dffdd3d63c00` لم يتغير.

- 2026-12-16: Refined privacy prompt per owner feedback: fixed bottom-left 176 × 79 px, two-word heading and two equal Accept/Decline buttons; full disclosure and analytics-only choice are under expandable details. Typecheck passed; six AR/EN viewport tests (320, 390, 1440) passed and Arabic mobile/desktop screenshots visually reviewed. Preview-only CI deployment pending; do not alter production or business data.
