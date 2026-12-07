# ذهبان | التقرير الهندسي

[المعاينة العربية](https://awaed-real-estate-preview.realdanger073.workers.dev/ar/stations/dhahban#project-plan) · [المعاينة الإنجليزية](https://awaed-real-estate-preview.realdanger073.workers.dev/en/stations/dhahban#project-plan)

**الأدلة الهندسية 75%، 9/12.** هـ1، هـ2، هـ4، هـ5، هـ6، هـ7، هـ8، هـ9، هـ11. **المخطط التفاعلي 83%، 10/12.** ت1–ت6 وت8 وت9 وت11 وت12. ت7 وت10 قيد استكمال مطابقة المكونات والحدود الجغرافية. [طريقة الاحتساب](README.md)

## الأدلة والتحقق

- عرض `20 Thousand Gas Station Presentation.pdf` يضم الموقع العام، مقتطف القرار المساحي وإشعار قبول التصاميم، ومخططات المكونات والتصورات. قرئت مساحة الأرض 20,420.14 م² من خانة مساحة الأرض وأُسندت إليها تفاصيل مرجع حدود المحطة. توجد إحداثية توطين مكتوبة في العرض، ولا تقدم بمفردها إسنادًا لمضلعات الموقع.
- قورنت الإحداثية المسجلة بالسياق الجغرافي العام. ظهرت مقاطع الطريق رقم 5 ضمن نطاق البحث في OSM. أمكن قراءة طريق الخدمة 25 م والشارع 32 م من رسم الموقع، دون مطابقة تسمية رسمية لكل جزء. الرسم يبيّن المظلة ومبانٍ ومواقف ومساحات خضراء، وملاحظات المخارج على اللوحة تحتاج تأكيد الوضع المنفذ. [OpenStreetMap لذهبان](https://www.openstreetmap.org/#map=17/21.90254/39.12096)
- في الألبوم مقتطفات تصميمية وفيديو تصور للمشروع. لم يتوفر من المصدر المستخدم ملف حدود متجه أو نقاط تحكم تربط حدود القرار المساحي بالموقع الحقيقي، ولا مسافات معتمدة أو جرد طريق الوصول المنفذ.

## التنفيذ والاختبار

أضيفت حدود ومكونات يمكن استكشافها ومواقف ومساحة الأرض المرجعية ومسارا الشارع بأعراضهما كما في الرسم. نموذج الشراء يخص المشروع بالكامل. اختبار Playwright المعزول يغطي البحث عن مظلة الوقود واختيارها وإظهار تفاصيلها وملء الشاشة. يتطلب التراكب الجغرافي للمضلعات اعتماد حدود مساحية رقمية والمداخل الفعلية. [طلب ذهبان](owner-requests.md)

## AR-01 architectural reference (December 2026)

The new preview-only local drawing is a manual trace of the supplied AR-01 architectural site plan. Coordinates are sheet-relative pixels, not survey coordinates. Land and fuel-canopy areas come from the schedule, not polygon measurement. Drive-through labels are display identifiers, not official unit numbers. The previous reference location remains available in the portfolio locations map only. Individual room allocations and georeferencing need detailed drawing/survey confirmation.
