# رِواء 1 | التقرير الهندسي

[المعاينة العربية](https://awaed-real-estate-preview.realdanger073.workers.dev/riwa1#project-plan) · [المعاينة الإنجليزية](https://awaed-real-estate-preview.realdanger073.workers.dev/en/riwa1#project-plan)

**الأدلة الهندسية 50%، 6/12.** هـ1، هـ4، هـ6، هـ8، هـ9، هـ11. **المخطط التفاعلي 75%، 9/12.** ت1–ت6 وت9 وت11 وت12. [طريقة الاحتساب](README.md)

## الأدلة والتحقق

- البروشور `بروشور مخطط رواء 1.pdf` يحمل 742 ج/س ويبين شمال اللوحة وتقسيم الاستخدامات والشوارع الداخلية والخارجية. البوستر الخلفي يربط 3 مناطق بجدول أرقام البلوكات وأعداد القطع ومساحاتها. النسخ الأمامية والتقييمات مراجع عرض ومقارنة منفصلة. اللوحة مرجع للترقيم، وجدول البوستر يصف البلوكات.
- يظهر في البروشور 236 قطعة سكنية و42 تجارية. أمكن ربط المركز التجاري C1 والمركز الصحي S11 بأرقامهما ومساحتيهما في البوستر. قرئت عروض 32 م للطرق المحيطية و20 م لبعض الطرق الداخلية ومواقع مساجد وحدائق. لا تربط ألوان اللوحة بحالات بيع.
- توفرت صور الموقع والتصور والمواد البصرية في الألبوم، مع مواد مشتركة لرِواء. البحث العام والمتاح من الخرائط الخارجية لم يوفر حدودًا رقمية موثقة مرتبطة باللوحة. يلزم ملف نقاط تحكم أو إحداثيات معتمدة ومطابقة مساحة كل قطعة، واعتماد المداخل والمواقف والواجهات والمسافات.

## التنفيذ والاختبار

تفاعلت نسخة مرجعية مستقلة مع الحدود ومجموعة مرافق وبلوك موثق، وأتيح مقتطف اللوحة الأصلية عند التكبير. اختبار Playwright المعزول يغطي البحث والاختيار والتفاصيل وملء الشاشة والتبديل إلى اللوحة. نموذج رغبة الشراء القائم يرسل بمفتاح رِواء 1. يظل ترقيم جميع القطع ظاهرًا في اللوحة المصورة ويحتاج رقمنة معتمدة ليصبح اختيارًا فرديًا. [طلب رِواء](owner-requests.md)


## December 2026 poster digitization

Preview-only reference geometry: 27 numbered blocks and 278 visible land-cell outlines, plus existing facilities and additional road centerlines. Poster SHA-256 matched the uploaded file. SIFT/RANSAC aligned poster raster to the existing reference sheet; manual block extents and conservative color/contour extraction preserve visible geometry. Block schedule areas/counts are transcribed, not polygon-derived. Manual correction separated the remaining cells; All individual plot numbers and areas were manually transcribed from the original source poster; every block area reconciles with its printed schedule within 0.15 m2 (rounding tolerance). Official cadastral georeferencing remains pending. No valuations, sale prices, availability or synthetic plot IDs are exposed. Interest form stores only the project and descriptive reference in notes.
