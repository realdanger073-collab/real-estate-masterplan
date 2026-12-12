# جرد مسارات V10

قراءة شجرة `app/` والتوجيه في `middleware.ts` حددت 60 ملف صفحة أو مسار طلب، إضافة إلى ملفات الخطأ والفهرسة والتطبيق. تُبيّن [مصفوفة الجودة](test-matrix.md) الاختبارات التي نُفذت. المسارات الديناميكية تتبع المعرفات المصرح بعرضها وتحتاج عينات اختبار معزولة.

| النوع | المسارات |
| --- | --- |
| الموقع العام | `/`، `/ar`، `/en`، وبادئتا اللغة قبل `about` و`advertisers` و`complaints` و`favorites` و`gallery` و`masterplan` و`offers` و`services`. يدعم البريد وروابط الاتصال مسار `about#contact`. |
| السياسات | `/[locale]/legal/[policy]` للخصوصية والشروط والملكية الفكرية. |
| العقارات والمشاريع | `/[locale]/projects` و`/[locale]/projects/[project]` و`/[locale]/project` و`/[locale]/properties` و`/[locale]/properties/[id]` و`/[locale]/properties/[id]/sheet` و`/[locale]/stations/[station]` و`/[locale]/upcoming/[project]`. |
| المداخل المستقلة | `/doha` و`/doha/opening` و`/doha_pdf` و`/riwa1` و`/riwa2` و`/invite` و`/r/[code]`. يعيد الوسيط توجيه المسارات القصيرة الثلاثة عشر ويحافظ على رابط المخطط العام غير المسبوق باللغة. |
| المراجع | `/[locale]/regulator-review` و`/login` و`/workspace` تحته. مساحة المراجع في المعاينة. |
| الدخول والإدارة | `/admin` و`/admin/login` و`/admin/mfa` و`/admin/forgot-password` و`/admin/reset-password` و`/admin/auth/recovery`. |
| عمل فريق عوايد | `/admin/campaigns` و`/admin/clients` و`/admin/complaints` و`/admin/guest-invitations` و`/admin/invitations` و`/admin/invitations/accept` و`/admin/invitations/opening` و`/admin/licenses` و`/admin/partnerships` و`/admin/pricing/cards` و`/admin/purchase-interest` و`/admin/resale` و`/admin/sales` و`/admin/sales/[id]` و`/admin/sales/users`. |
| التقارير والتصدير | `/admin/campaigns/export` و`/admin/clients/export` و`/admin/inquiries/export` و`/admin/interest/export` و`/admin/pricing/export` و`/admin/pricing/reconciliation`. |
| API وSEO والأخطاء | `/api/health` و`/api/qa/tracking` و`/api/campaign-contact` و`/api/property-interest` و`/api/public-properties` و`/manifest.webmanifest` و`/robots.txt` و`/sitemap.xml`. حدود أخطاء مستقلة للموقع والإدارة وصفحة 404 للغة. |

في Supabase المعزول، أظهر الجرد `project:doha-hills` منشورًا و71 صفًا منشورًا للدوحة. توفر بقية العناصر يتبع كتالوج المشروع وبوابة البشاير. لم تُجرَ مراجعة على بيانات الإنتاج الخاصة.
