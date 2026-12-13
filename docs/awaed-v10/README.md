# AWAED V10 — MASTER LAUNCH PACKAGE

> **قرار التشغيل الأحدث — 13 ديسمبر 2026:** عوايد موقع مؤسسي لتسويق المشاريع التي تتولى الشركة تسويقها، دون تسجيل معلنين خارجيين أو نشر ذاتي للغير. الاستضافة السعودية ونفاذ والربط وترخيص المنصة مسار مستقبلي وفق قرار المالك، مع بقاء حسم التصنيف والالتزامات النظامية الحالية شرطًا مستقلًا. لا إعفاء مفترض، وتبقى تراخيص النشاط والإعلان وحماية البيانات وفق انطباقها. المرجع: [خارطة التشغيل والتطوير](corporate-operational-roadmap.md).


## حادثة التوافر وتحديث الدوحة

[سجل المعالجة والتحقق على Preview](critical-prelaunch.md). يشمل إخفاقات Cloudflare، اختبار الحمل، تصحيح صفحة الحملة ومرجع PDF، والوسائط.

## محضر القبول السابق

**المعاينة مجمدة على V10.2 عند b0a785f.** اختُبر V10.3 عند d673c1a ونجح في 600 اختبار دون إعادة أو تخطٍ، ثم أُعيد V10.2 بعد ثبوت تراجع LCP الدوحة في مقارنة متزامنة. اجتاز العامل المجمد 55 فحصًا بعد التراجع. قرار الإطلاق NO-GO. يضم محضر القبول نتائج الأداء والبوابات الـ34 وخطوات الإغلاق. [AWAED_FINAL_ACCEPTANCE](../../AWAED_FINAL_ACCEPTANCE.md).

## التقرير التنفيذي لإصدار V10.2

**المعاينة متاحة بمرشح V10.2 `b0a785f`. قرار الإطلاق الرسمي NO-GO.** اجتازت الحالات الـ46 المتخطاة سابقًا. اجتاز المرشح 597 اختبارًا بعد إعادة محاولة واحدة، وفحص 55 مسارًا بعد النشر. تتطلب الموافقة النظامية إثبات التراخيص والتوثيق وربط الهيئة وتوثيق المعلنين والاستضافة داخل المملكة. [معاينة عوايد](https://awaed-real-estate-preview.realdanger073.workers.dev) · [سير V10.2](https://github.com/realdanger073-collab/real-estate-masterplan/actions/runs/48984924650).

| البوابة | قرار العمل | الدليل أو الشرط |
| --- | --- | --- |
| Technical Readiness | GO للمعاينة | اجتاز البناء وCI المتكامل وفحص HTTP للنسخة المستضافة. القبول التجاري مرتبط بسائر البوابات. |
| Design Readiness | CONDITIONAL GO | اجتازت 24 صفحة و13 عرضًا فحص Chromium للعرض الأفقي. تبقى اختبارات الأجهزة والمتصفحات الداخلية. |
| Customer Experience Readiness | CONDITIONAL GO | وصل زر الحملة إلى المخطط بلوحة المفاتيح. نجحت رحلة الحفظ وتأكيدها ثم إتاحة واتساب ببيانات اصطناعية. |
| Marketing Readiness | NO-GO | صلاحية ترخيص الإعلان وتطابق مواد الحملة ومصادرها وحسابها شروط للإطلاق. |
| Analytics Readiness | CONDITIONAL GO | الخاصية الرسمية متصلة. الاستقبال من كل مصدر وإعداد المفتاح وتصنيف التحويل يحتاج تحققًا مستقلًا. |
| CRM Readiness | CONDITIONAL GO | نجحت محاكاة الإدارة وحفظ رغبة شراء قطعة وإحالتها في قاعدة المعاينة. يبقى قبول حسابات الموظفين الفعلية. |
| Security Readiness | CONDITIONAL GO | نجح تدقيق التبعيات ودخول المراجع المعزول والانتهاء والإلغاء. يبقى قبول أدوار الموظفين واختبار الاستعادة عند الانتقال إلى بنية التشغيل. |
| Operational Readiness | NO-GO | الاستضافة المطلوبة والملكية التشغيلية وخطة التراجع والمراقبة تحتاج الإثبات. |
| Regulatory Readiness | NO-GO | إجراءات المركز السعودي للأعمال، نفاذ، الربط، وتوثيق التراخيص. [المصفوفة](compliance.md) |

## فهرس التسليم

- [V10.2 — مرشح الإطلاق والأدلة وتغطية الحالات المتخطاة](v10-2.md).
- [قبول التشغيل وخطوات اختبار الآيفون](v10-2-operations.md).
- [V10.1 — مراجعة تجربة العميل والأداء والإحالات والمراجع](v10-1.md).
- [سجل المتطلبات ومصادر القرارات](../../AWAED_MASTER_PROJECT_REGISTER.md).
- [سجل التنفيذ والالتزامات](../../AWAED_V10_PROGRESS.md).
- [الدمج والواجهة والمخططات وPDF والقياس وCRM وSEO والأمان](integration-audit.md).
- [مصفوفة الجودة وتغطية الاختبارات والأجهزة](test-matrix.md).
- [جرد الصفحات ومسارات الإدارة وواجهات API](route-inventory.md).
- [مصفوفة الامتثال والاستضافة ونفاذ والربط](compliance.md).
- [قرارات المالك والتكاليف وخطة النشر والتراجع والمراقبة](release-runbook.md).

## Hosted acceptance after prelaunch fixes

[d51719f validation and raw evidence](d51719f-hosted-acceptance.md). Technical internal CONDITIONAL GO; commercial release NO-GO.

## Workers Paid follow-up (2026-12-13)

Owner confirmed plan upgrade. Post-upgrade 55/55 route checks and 45/45 bounded load passed; 98 logged successful executions, no exceededCpu observed in the query window. See [adoption evidence and constraints](workers-paid-adoption.md). Not a production release authorization.

## Launch acceptance follow-up (2026-12-13)

CRM fixture passed; hosted 55/55 routes and 6/6 map checks passed; 201 observed ok Worker outcomes without exceededCpu; restricted median LCP passes with significant first-home outlier. Production schema prerequisites confirmed read-only. Provider receipt and release gates remain open. [Handover and evidence](final-launch-acceptance.md).
