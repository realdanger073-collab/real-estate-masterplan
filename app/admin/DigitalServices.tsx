const services = [
  [
    "Google Analytics",
    "قياس الزيارات الخارجية متوقف في المعاينة",
    "مراجعة تدفق GA4 قبل التفعيل",
    "https://analytics.google.com/"
  ],
  [
    "Google Tag Manager",
    "الأحداث مهيأة خلف الموافقة وإعداد التفعيل",
    "مراجعة مساحة العمل مع مالك الحساب",
    "https://tagmanager.google.com/"
  ],
  [
    "Search Console",
    "المعاينة محجوبة عن الفهرسة",
    "التحقق من الموقع المعتمد وإرسال خريطته عند الإطلاق",
    "https://search.google.com/search-console"
  ],
  [
    "Google Maps",
    "بانتظار التحقق",
    "تصوير فيديو إثبات النشاط",
    "https://business.google.com/"
  ],
  [
    "Google Workspace",
    "طلب تحرير النطاق مرسل",
    "متابعة الطلب 78293633",
    "https://toolbox.googleapps.com/"
  ],
  [
    "WhatsApp Business",
    "الربط الآلي غير مكتمل",
    "إعداد API واختباره",
    "https://business.facebook.com/"
  ],
  [
    "Cloudflare",
    "الاستضافة مرتبطة",
    "مراجعة النشر والنطاق",
    "https://dash.cloudflare.com/"
  ],
  [
    "Supabase",
    "قاعدة البيانات مرتبطة",
    "استكمال النسخ الاحتياطي واختبار الاستعادة",
    "https://supabase.com/dashboard"
  ],
  [
    "Snapchat Ads (Windsor.ai)",
    "حساب «مسوق عقاري Self Service» معتمد للتقارير فقط",
    "استبعاد الحسابات الأخرى دون تشغيل حملات إعلانية",
    "https://ads.snapchat.com/"
  ]
];
export function DigitalServices() {
 return <section className="space-y-4 rounded-2xl border border-stone bg-white p-5"><h2 className="text-xl font-bold">التكاملات والخدمات الرقمية</h2><p className="text-sm text-ink-soft">إعدادات التشغيل ومراجع لوحات الخدمات. تعرض لوحة الإدارة إحصاءات اهتمام القطع المحلية عند توفرها.</p><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{services.map(([name,status,next,url]) => <article key={name} className="rounded-xl border border-stone p-4"><h3 className="font-bold">{name}</h3><p className="mt-2 text-sm">{status}</p><p className="mt-1 text-sm text-ink-soft">{next}</p><a href={url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm underline">فتح إدارة الخدمة</a></article>)}</div></section>;
}
