# معالجة حادثة المعاينة قبل الإطلاق

**الإطلاق التجاري NO-GO.** يبدأ التحقيق من V10.2 عند b0a785f وإصدار عامل المعاينة a9f93cd1-47d6-439c-8a7e-233fa8bcbc2a. إفادة صاحب المشروع عن فشل 44 من 55 أثناء تزامن التصفح هي الدليل الأول. أعاد اختبار مستقل 43 نجاحًا و12 إخفاقًا بحالة 503 في الجولة المتتابعة. في فحص الحمل المحدود ظهر Error 1102 على /en و/doha عند التوازي 1، فتوقفت الجولة قبل رفع التوازي. [إعادة إنتاج المسارات](evidence/critical-prelaunch/route-baseline.json) · [فحص الحمل قبل المعالجة](evidence/critical-prelaunch/bounded-before.json).

## السجلات والسبب

من 21:40 إلى 22:17 UTC يوم 12 ديسمبر، أظهرت سجلات عامل V10.2 ‏95 استجابة 503 مقترنة بنتيجة exceededCpu، وخمس نتائج exceededCpu بلا حالة HTTP مسجلة. لا يظهر تجاوز للذاكرة في هذه النافذة. ظهر أيضًا سبع استجابات HTTP 500 خرجت من التطبيق بنتيجة تشغيل ok. أظهرت سجلاتها أخطاء أثناء تحميل وحدات Next.js في الصحة وrobots وsitemap والتصدير. السجل يثبت تجاوز ميزانية CPU سببًا لأخطاء 503، ويترك ارتباطه السببي بأخطاء تحميل الوحدات منفصلًا. لا يثبت رمز 1102 وحده نوع المورد. [تجميع Cloudflare](evidence/critical-prelaunch/cloudflare-incident.json) · [حدود Workers](https://developers.cloudflare.com/workers/platform/limits/) · [مرجع أخطاء وقت التشغيل](https://developers.cloudflare.com/workers/observability/errors/).

في مقارنة هادئة على عامل المعاينة نفسه نجح 30 طلب قراءة بين V10.2 وV10.3، مع مطابقة بصمات ملفات JavaScript في الصفحات التي نشرتها. التقلب بين الجولات يؤكد ضرورة التحقق بالحمل المتدرج وعدم الاستناد إلى زيارة واحدة. [المقارنة](evidence/critical-prelaunch/compare-load.json).

## التغيير ونشر المعاينة

في الالتزام 8c53442 تُصغّر حزمة Preview، وتستخدم تسع وجهات عامة محددة ذاكرة Edge لمدة 45 ثانية لكل إصدار. تستمر الصفحات في إرسال Cache-Control خاص إلى المتصفح. يمر الطلب ذو الجلسة أو المصادقة أو معلمات الحملة أو RSC إلى تطبيق Next مباشرة. وكذلك المخططات والمخزون والإدارة وواجهات API والإحالات. تتطلب الكتابة في الذاكرة صفحة HTML ناجحة بلا Set-Cookie ومع رأس noindex. اختُبرت الحالات الأربع محليًا للكتابة واختلاف الإصدار والعزل وتحمّل فشل قراءة الذاكرة. [سير المعاينة](https://github.com/realdanger073-collab/real-estate-masterplan/actions/runs/49033195736).

اجتاز 8c53442 ‏55 فحص مسار و45 طلبًا بتوازٍ 1 و2 و3 دون خطأ. في اختبار مستقل جمع التصفح وطلبات القراءة ظهر Error 1102 على /ar و/en. نجح المتصفح حينها في عرض الصفحات الثماني المختارة. يثبت ذلك أن التخفيف الأول لم يغلق فشل الرئيسية تحت التزامن. نجحت خرائط الدوحة في الوضع العادي، وعند تعطيل مزود الخرائط، وعند غياب WebGL. تعذّر فتح نافذة القطعة الإنجليزية في أول جولة للمتصفح ثم نجحت ثلاث محاولات موجهة من أول نقرة. أثبت اختبار QA إصدار أحداث التتبع مرة واحدة وسحب الموافقة بحجب اتصال كل جهات الإعلان. [المسارات](evidence/critical-prelaunch/routes-after-first-fix.json) · [الحمل المتدرج](evidence/critical-prelaunch/bounded-after.json) · [الحمل مع التصفح](evidence/critical-prelaunch/bounded-with-browser-8c53442.json) · [خريطة الدوحة](evidence/critical-prelaunch/map-browser.json) · [فحص الإنجليزية](evidence/critical-prelaunch/english-map-diagnostic.json) · [QA للتتبع](evidence/critical-prelaunch/tracking.json).

أضيفت عبارة البناء في صفحة الحملة عند 810136f، وثبت ظهورها مع بقاء UTM ومسار ملف PDF المحجوب. [المراجعة المستضافة](evidence/critical-prelaunch/live-campaign-revision.json) · [لقطة الجوال](evidence/critical-prelaunch/live-campaign-revision.webp). عند e3763a0 شمل التخفيف الرئيسية العامة بالعربية والإنجليزية. يُحفظ فقط HTML غير المشفّر ضمن حد الفحص، والخالي من روابط أو أسماء البشاير. يمكن أن يتأخر ظهور مشروع جرى تفعيله حديثًا حتى تنتهي النسخة المخبأة، ولا تُحفظ صفحة تعرضه. اختُبرت هذه الحالة وحالة الاستجابة الكبيرة. [سير تعديل الصفحة](https://github.com/realdanger073-collab/real-estate-masterplan/actions/runs/49035103153) · [سير المرشح الجامع](https://github.com/realdanger073-collab/real-estate-masterplan/actions/runs/49036254224).

نُشر e3763a0 إلى عامل المعاينة c34986c0-cca9-485a-842b-a1f7ece73765. اجتاز TypeScript وبناء Cloudflare و463 اختبار متصفح و143 اختبار بيانات وعامل. المجموع 606 من المحاولة الأولى دون تخطٍ. اجتاز 55 من 55 مسارًا من CI ومن اللابتوب. تكررت استجابة 503 وError 1102 في Rِواء 2 وذهبان عند التوازي 1 في جولة، وفي الرئيسية والدوحة مع التصفح المتزامن. سجل Cloudflare بعد النشر 13 استجابة 503 بنتيجة exceededCpu ونتيجة exceededCpu بلا استجابة HTTP. أثبتت بعض الطلبات وصول محتوى مخبأ، ولم تُغلق مشكلة التوافر في بقية ظروف الاختبار. [الاختبارات](evidence/critical-prelaunch/candidate-ci-browser-summary.json) · [فحص 55 مسارًا](evidence/critical-prelaunch/candidate-route-smoke.json) · [الحمل](evidence/critical-prelaunch/candidate-bounded-after.json) · [الحمل مع المتصفح](evidence/critical-prelaunch/candidate-bounded-with-browser.json) · [سجل Cloudflare بعد الإصلاح](evidence/critical-prelaunch/cloudflare-final-candidate.json).

<!-- ACTIVE_DECISION -->

## الدوحة والوسائط

- نسخة Doha-Hills-Final-Interactive.pdf من Drive فُتحت بحساب مخوّل وتمت مطابقة الصفحة المرسومة. يظهر رقما فال والإعلان وهما مطابقان لما تعرضه صفحة بيانات الشركة. البروشور يضم نسخة رخصة فال للوساطة والتسويق العقاري يتطابق رقمها مع الموقع، بتاريخ إصدار 24 مايو 2026 وانتهاء مدون 24 مايو 2027. تعذر فتح نتيجة التحقق المباشر لدى الهيئة لأن الوجهة أعادت 403. مستخرج رخصة إعلان الدوحة وسريانه ما زالا مطلوبين. فُحصت ثماني روابط مضمّنة، وفُك رمز QR الذي يفتح صفحة الدوحة. رابط الاتجاهات يطابق الرابط المعتمد.
- وصف المرجع السابق أربعة عناصر بأنها أراضٍ تجارية. طلب المالك استبدال العبارة في PDF وصفحة الحملة. يورد بروشور مخطط 722 ج/س «أربعة أدوار وملحق» على مستوى المخطط، مع سكني عمائر وتجاري، ويميّز حدائق ومسجدًا ومرفقًا تعليميًا وتجاريًا. أزيل وصف الأربع أراضٍ من الملف واستُبدل بعبارة عدد الأدوار، مع إبقاء 71 قطعة سكنية. تطابقت الروابط الثمانية ومواقعها ورمز QR بعد التعديل. حُدث الملف الخاص في موقعه بنفس المعرّف والصلاحيات وتطابقت بصمته مع النسخة المفحوصة. بقي بيان البناء على مستوى المخطط وبقيت تصنيفات القطع الهندسية وأسعارها وحالاتها كما كانت. بيانات البروشور (local evidence retained) · إثبات استبدال العبارة (local evidence retained).
- صفحة الحملة مستقلة وتعرض شعار الدوحة على خلفية الموقع، وتنقل المستخدم إلى تفاصيل المشروع أو المخطط أو نموذج الاهتمام. تمر وسوم الحملات المسموح بها عبر روابط المشروع. تحققت مطابقة صورة الغلاف لأصل aerial_closeup_v3.png من مجلد الدوحة المحلي المطابق لمجموعة Creative. الإفصاح أسفل الصورة يصفها بأنها صورة للتصميم المقترح. تبقى الادعاءات المرتبطة بالتراخيص أو الارتفاعات أو تصنيف العناصر متوقفة لحين المطابقة.
- فُك ترميز 397 ملف صورة و8 مقاطع فيديو كاملة. يحتوي سجل المعرض على 160 صورة فريدة، منها 76 ظاهرة مع إخفاء البشاير. تحققت صور المصغرات ومراجع المصادر لكل صورة مدرجة. سبعة مقاطع للمعرض، منها خمسة ظاهرة افتراضيًا مع إخفاء البشاير. يوجد مقطع إضافي خارج المعرض لصفحة الدوحة. مقارنة الجودة الفنية لا تمنح إذن نشر لمواد تتطلب اعتمادًا. [جرد الوسائط](evidence/critical-prelaunch/media-integrity.json) · عينات مرئية من المقاطع الثمانية (local evidence retained).

## طلبات المشروع السابقة

أُعيدت مراجعة 34 بندًا في [محضر القبول](../../AWAED_FINAL_ACCEPTANCE.md#حالة-مراحل-المشروع-الـ34) و[سجل المشروع](../../AWAED_MASTER_PROJECT_REGISTER.md)، مع التاريخ البرمجي وأرشيف المحادثات المحلي المتاح. شمل البحث النصي ملفات الجلسات المتاحة تحت ديسمبر وملفات المنصة والفروع ذات الصلة. ظهر وصف «أربعة أدوار وملحق» في بروشور الدوحة المتاح. وفق توضيح المالك يقتصر التعديل على استبدال عبارة الأربع أراضٍ في صفحة الحملة والملف المرجعي. يبقى الادعاء باشتراط خاص بكل قطعة مرهونًا بوثيقته الهندسية. يعتمد إغلاق البنود القديمة على أدلتها الفردية المذكورة في سجل القبول، وتحدّث هذه الحادثة حالة الأداء والتوافر والاختبار والنشر. تظل اختبارات الآيفون الفعلية، ومستند الترخيص والمخطط الموقّع، والتأكد من استقبال أحداث QA لدى منصات الإعلان، من الشروط المفتوحة.

| البند المتأثر | قرار القبول |
| --- | --- |
| تحمل التزامن | FAIL في المعاينة عند التصفح المتزامن. التأكيد من Edge Logs موثق. |
| الخرائط والإحالات | بياناتها ومساراتها محفوظة. اختبار القراءة المعاد معزول عن العملاء والحملات. |
| الإدارة والتتبع | الاختبارات المحلية المعزولة تغطي الواجهات والأدوار وموافقة التتبع. تظل أدلة استقبال المزود الخارجي شرطًا مستقلًا. |
| الجهات والوثائق الهندسية | تحتاج نسخة موقعة تربط الاشتراط بالقطع أو نوع الاستخدام وإثبات رخصة الإعلان. |
| التكاليف وProduction | حُصرت التعديلات في إعدادات Preview والكود الموثق. لا إجراء مالي أو ترحيل بيانات. |


## Continuation after e3763a0

- Local source: disabled speculative Next Link prefetch on shared header/footer, home and campaign links; switched the public footer to the anonymous RLS client with the existing site_profile key filter; aligned the documented building configuration on both Doha detail views. No data, credentials, plans, prices or publication flags were changed.
- TypeScript: PASS. Local data/Worker suite: 146 passed, zero failed/skipped. These are source-level results, not evidence of hosted stability.
- Direct Wrangler login is not authenticated. The existing Preview-only GitHub workflow is the permitted deployment path.
- The previous hosted CPU failures remain an open release gate until a new deployment and bounded checks pass. No production release or billing change.
- Private PDF-related evidence and sampled frames are retained locally; only non-sensitive operational evidence is committed to the public repository.

- Subsequent hosted validation: [d51719f acceptance](d51719f-hosted-acceptance.md). Bounded and browser concurrency checks pass; live CPU telemetry and commercial gates remain open.
