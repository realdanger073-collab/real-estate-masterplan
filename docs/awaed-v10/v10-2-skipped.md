# الحالات الـ46 المتخطاة في V10.1

تستند القائمة إلى شروط التخطي في `7931e8b` ونتائج Playwright المفصلة. كل سطر يمثل تشغيل حالة في ملف جهاز مستقل.

[نتائج الحالات بالأسماء](evidence/v10-2/browser-outcomes.json) · [سير الاختبارات](https://github.com/realdanger073-collab/real-estate-masterplan/actions/runs/48984924650).

## سبب التخطي ومتطلبات كل مجموعة

| الملف | الوظيفة | السبب السابق | أثر الإطلاق | متطلبات التشغيل |
| --- | --- | --- | --- | --- |
| `responsive-layout.spec.ts` | سلامة العرض والقائمة ولوحة المفاتيح عبر المقاسات | المقاسات كانت مقاسة بملف سطح المكتب فقط | P1 لتجربة الأجهزة | Chromium وهاتف أو لوحي بمحاكاة العرض ولقطة بمقياس CSS |
| `scroll-reveal.spec.ts` | الحركة وتوفر المحتوى | استُبعد ملف الهاتف لتشابه المحتوى أو افتراض صف سطح المكتب | P2 للحركة وP1 لبقاء المحتوى | Chromium الهاتف مع تبديل الحركة أو تعطيل JavaScript وفق الحالة |
| `visual-refresh.spec.ts` | إتاحة غلاف رِواء ورابط الاهتمام | اختبار HTML نفسه كان محصورًا بسطح المكتب | P1 لرحلة الاهتمام | Chromium الهاتف أو اللوحي وسياق بدون JavaScript |
| `campaigns.spec.ts` | الإحالة والموافقة وCRM وتقرير المؤثر وQR والتصدير | كانت رحلة بيانات الاختبار مخصصة لسطح المكتب | حاسم لقبول الحملات والخصوصية | Chromium الهاتف أو اللوحي وخدمة Supabase اصطناعية محلية |
| `analytics-isolated.spec.ts` | الموافقة والإسناد والأحداث ونظافة البيانات | اختبار الحاوية المعزولة كان يُجرى مرة على سطح المكتب | حاسم للخصوصية والقياس | Chromium الهاتف أو اللوحي وحاوية GTM اصطناعية وطلبات عامة محجوبة |
| `unified-plan-display.spec.ts` | المخططات الهندسية وأدواتها والمقاسات | أبعاد CSS كانت تُقاس مرة واحدة بسطح المكتب | P1 لتجربة العملاء | Chromium الهاتف أو اللوحي ومحاكاة WebGL وموارد الخريطة في الاختبار |

## نتيجة كل حالة

| الملف | اسم الاختبار | ملف الجهاز | النتيجة |
| --- | --- | --- | --- |
| `analytics-isolated.spec.ts` | a persisted purchase-interest form queues one lead and carries no contact data | `admin-mobile` | PASS من المحاولة الأولى |
| `analytics-isolated.spec.ts` | a persisted purchase-interest form queues one lead and carries no contact data | `admin-tablet` | PASS من المحاولة الأولى |
| `analytics-isolated.spec.ts` | advertising opt-in, analytics-only, and withdrawal | `admin-mobile` | PASS من المحاولة الأولى |
| `analytics-isolated.spec.ts` | advertising opt-in, analytics-only, and withdrawal | `admin-tablet` | PASS من المحاولة الأولى |
| `analytics-isolated.spec.ts` | consent, sanitized UTM, duplicate prevention and contact events | `admin-mobile` | PASS من المحاولة الأولى |
| `analytics-isolated.spec.ts` | consent, sanitized UTM, duplicate prevention and contact events | `admin-tablet` | PASS من المحاولة الأولى |
| `analytics-isolated.spec.ts` | decline and nonofficial or private paths never initialize GTM | `admin-mobile` | PASS من المحاولة الأولى |
| `analytics-isolated.spec.ts` | decline and nonofficial or private paths never initialize GTM | `admin-tablet` | PASS من المحاولة الأولى |
| `analytics-isolated.spec.ts` | partnership conversion follows persistence, without exposing personal data | `admin-mobile` | PASS من المحاولة الأولى |
| `analytics-isolated.spec.ts` | partnership conversion follows persistence, without exposing personal data | `admin-tablet` | PASS من المحاولة الأولى |
| `campaigns.spec.ts` | QR and export denied before login; report and QR after admin login | `admin-mobile` | PASS من المحاولة الأولى |
| `campaigns.spec.ts` | QR and export denied before login; report and QR after admin login | `admin-tablet` | PASS من المحاولة الأولى |
| `campaigns.spec.ts` | short link, opt-in, repeat, lead attribution, contact, withdrawal and decline | `admin-mobile` | PASS من المحاولة الأولى |
| `campaigns.spec.ts` | short link, opt-in, repeat, lead attribution, contact, withdrawal and decline | `admin-tablet` | PASS من المحاولة الأولى |
| `responsive-layout.spec.ts` | layout 1024x768 | `chromium-mobile` | PASS من المحاولة الأولى |
| `responsive-layout.spec.ts` | layout 1024x768 | `chromium-tablet` | PASS من المحاولة الأولى |
| `responsive-layout.spec.ts` | layout 1366x768 | `chromium-mobile` | PASS من المحاولة الأولى |
| `responsive-layout.spec.ts` | layout 1366x768 | `chromium-tablet` | PASS من المحاولة الأولى |
| `responsive-layout.spec.ts` | layout 1920x1080 | `chromium-mobile` | PASS من المحاولة الأولى |
| `responsive-layout.spec.ts` | layout 1920x1080 | `chromium-tablet` | PASS من المحاولة الأولى |
| `responsive-layout.spec.ts` | layout 2560x1440 | `chromium-mobile` | PASS من المحاولة الأولى |
| `responsive-layout.spec.ts` | layout 2560x1440 | `chromium-tablet` | PASS من المحاولة الأولى |
| `responsive-layout.spec.ts` | layout 320x568 | `chromium-mobile` | PASS من المحاولة الأولى |
| `responsive-layout.spec.ts` | layout 320x568 | `chromium-tablet` | PASS من المحاولة الأولى |
| `responsive-layout.spec.ts` | layout 3440x1440 | `chromium-mobile` | PASS من المحاولة الأولى |
| `responsive-layout.spec.ts` | layout 3440x1440 | `chromium-tablet` | PASS من المحاولة الأولى |
| `responsive-layout.spec.ts` | layout 3840x2160 | `chromium-mobile` | PASS من المحاولة الأولى |
| `responsive-layout.spec.ts` | layout 3840x2160 | `chromium-tablet` | PASS من المحاولة الأولى |
| `responsive-layout.spec.ts` | layout 390x844 | `chromium-mobile` | PASS من المحاولة الأولى |
| `responsive-layout.spec.ts` | layout 390x844 | `chromium-tablet` | PASS من المحاولة الأولى |
| `responsive-layout.spec.ts` | layout 768x1024 | `chromium-mobile` | PASS من المحاولة الأولى |
| `responsive-layout.spec.ts` | layout 768x1024 | `chromium-tablet` | PASS من المحاولة الأولى |
| `scroll-reveal.spec.ts` | nearby homepage cards stagger within the same viewport | `chromium-mobile` | PASS من المحاولة الأولى |
| `scroll-reveal.spec.ts` | server-rendered content stays visible without JavaScript | `chromium-mobile` | PASS من المحاولة الأولى |
| `unified-plan-display.spec.ts` | Unified plan viewport 1440x900 | `admin-mobile` | PASS من المحاولة الأولى |
| `unified-plan-display.spec.ts` | Unified plan viewport 1440x900 | `admin-tablet` | PASS من المحاولة الأولى |
| `unified-plan-display.spec.ts` | Unified plan viewport 1920x1080 | `admin-mobile` | PASS من المحاولة الأولى |
| `unified-plan-display.spec.ts` | Unified plan viewport 1920x1080 | `admin-tablet` | PASS من المحاولة الأولى |
| `unified-plan-display.spec.ts` | Unified plan viewport 3840x2160 | `admin-mobile` | PASS من المحاولة الأولى |
| `unified-plan-display.spec.ts` | Unified plan viewport 3840x2160 | `admin-tablet` | PASS من المحاولة الأولى |
| `unified-plan-display.spec.ts` | Unified plan viewport 390x844 | `admin-mobile` | PASS من المحاولة الأولى |
| `unified-plan-display.spec.ts` | Unified plan viewport 390x844 | `admin-tablet` | PASS من المحاولة الأولى |
| `unified-plan-display.spec.ts` | Unified plan viewport 768x1024 | `admin-mobile` | PASS من المحاولة الأولى |
| `unified-plan-display.spec.ts` | Unified plan viewport 768x1024 | `admin-tablet` | PASS من المحاولة الأولى |
| `visual-refresh.spec.ts` | the hero remains readable without JavaScript | `chromium-mobile` | PASS من المحاولة الأولى |
| `visual-refresh.spec.ts` | the hero remains readable without JavaScript | `chromium-tablet` | PASS من المحاولة الأولى |

أُزيلت شروط التخطي فقط وأُبقيت شروط النجاح. أضيف فحص استمرار UTM إلى نموذج الحفظ، وحُجبت اتصالات WebSocket وخدمات العمال في محاكي التحليلات. في محاولة Windows التجريبية توقف خادم التطوير أثناء بعض الاختبارات، وظهرت أيضًا حالات تعذر فيها تأكيد الانتقال ضمن الوقت المتوقع. سجل Linux أعلاه هو إثبات التنفيذ المعزول لنفس الحالات، وليس إثبات جهاز Safari أو متصفح تطبيق فعلي.
