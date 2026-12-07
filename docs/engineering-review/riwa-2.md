# رِواء 2 | التقرير الهندسي

[المعاينة العربية](https://awaed-real-estate-preview.realdanger073.workers.dev/riwa2#project-plan) · [المعاينة الإنجليزية](https://awaed-real-estate-preview.realdanger073.workers.dev/en/riwa2#project-plan)

**الأدلة الهندسية 50%، 6/12.** هـ1، هـ4، هـ6، هـ8، هـ9، هـ11. **المخطط التفاعلي 75%، 9/12.** ت1–ت6 وت9 وت11 وت12. [طريقة الاحتساب](README.md)

## الأدلة والتحقق

- البروشور `بروشور مخطط رواء 2.pdf` يبين 743 ج/س، الممر الأوسط، المدارس والمساجد والمركز الصحي. يربط البوستر الخلفي منطقتين مستقلتين بجدول البلوكات وأعداد القطع والمساحات. فُصلت اللوحة والهندسة والصور الخاصة عن رِواء 1. بعض مواد التسويق مشتركة بحسب سجل الألبوم.
- في اللوحة 374 قطعة سكنية و30 تجارية، وشوارع محيطية بعرض 32 م وبعض الشوارع الداخلية بعرض 20 م. تمت مراجعة شكل الممر ومواضع المدارس والمساجد على نسخة اللوحة المرئية. يتطلب تحويل أرقام القطع إلى مضلعات مطابقة جدول مصدري وCRS.
- لم يوفر البحث الخارجي إسنادًا مؤكدًا لحدود 743 أو أسماء محاور تربط باللوحة. بقيت الإحداثيات، الحدود الرسمية والأبعاد الفردية، المداخل المعتمدة والمسافات إلى المعالم ضمن المتبقي.

## التنفيذ والاختبار

عُرضت الحدود المرجعية والممر والمرافق القابلة للاختيار، مع تصفية بالأنواع ولوحة مرجعية قابلة للتكبير. يغطي اختبار Playwright المعزول البحث عن مسجد الممر وعرض تفاصيله وملء الشاشة وتبديل الرسم. يستمر نموذج رغبة الشراء بمفتاح رِواء 2، وتظهر استعمالات الرسم بصفتها مرجعًا هندسيًا. [طلب رِواء](owner-requests.md)


## December 2026 poster digitization

Preview-only reference geometry: 37 numbered blocks and 404 visible land-cell outlines, plus existing facilities and additional road centerlines. Poster SHA-256 matched the uploaded file. SIFT/RANSAC aligned poster raster to the existing reference sheet; manual block extents and conservative color/contour extraction preserve visible geometry. Block schedule areas/counts are transcribed, not polygon-derived. Manual correction separated the remaining cells; All individual plot numbers and areas were manually transcribed from the original source poster; every block area reconciles with its printed schedule within 0.15 m2 (rounding tolerance). Official cadastral georeferencing remains pending. No valuations, sale prices, availability or synthetic plot IDs are exposed. Interest form stores only the project and descriptive reference in notes.
