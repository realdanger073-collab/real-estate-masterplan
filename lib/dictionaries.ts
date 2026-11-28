import type { Locale } from "./i18n";

/**
 * All visible copy lives here. Text in [square brackets] or marked "placeholder"
 * is a stand-in for real project content that has not been supplied yet.
 */
const en = {
  meta: {
    title: "Waleed Masterplan | Land plots",
    description: "Explore Waleed Masterplan, view the project overview and browse the illustrative plot layout.",
  },
  brand: { name: "Waleed Masterplan", tagline: "Land plots masterplan" },
  nav: { home: "Home", project: "Project", masterplan: "Masterplan", contact: "Contact", label: "Main navigation" },
  lang: { switchTo: "العربية", switchLabel: "Switch to Arabic" },
  demo: {
    badge: "Demo data",
    note: "Plots, areas, statuses and the layout shown here are sample data, not real project information.",
  },
  status: { available: "Available", reserved: "Reserved", sold: "Sold" },
  home: {
    heroTitle: "Find your plot on the masterplan",
    heroText:
      "Explore the illustrative layout, review plot details and send an inquiry to the project team.",
    ctaPrimary: "Open the masterplan",
    ctaSecondary: "Contact the sales team",
    ctaProject: "Explore the project",
    mapCaption: "Schematic demo layout. Not the real site plan.",
    overviewTitle: "About the project",
    overviewText:
      "Project information, location and key details will be published here once confirmed by the project team.",
    factsTitle: "Project facts",
    facts: [
      { label: "Location", value: "To be provided" },
      { label: "Total area", value: "To be provided" },
      { label: "Number of plots", value: "To be provided" },
      { label: "Handover", value: "To be provided" },
    ],
    availabilityTitle: "Plot availability",
    availabilityText: "Live counts from the demo data below.",
    plotsSuffix: "plots",
    contactTitle: "Talk to the sales team",
    contactText:
      "Use the inquiry form below to contact the project team. Official contact details will be added when available.",
    contactCta: "Contact details coming soon",
    inquiryForm: {
      title: "Send an inquiry",
      name: "Full name",
      email: "Email",
      phone: "Phone (optional)",
      message: "Your message",
      submit: "Send inquiry",
      privacy: "Your details are used only to respond to this inquiry.",
    },
  },
  project: {
    title: "Project overview",
    intro: "A closer look at the project, its vision and key information.",
    aboutTitle: "About the project",
    aboutText: "The project overview will be completed with approved details about its vision, location and features.",
    factsTitle: "Key information",
    contactTitle: "Want to know more?",
    contactText: "Send an inquiry and the project team can follow up with you.",
    contactCta: "Send an inquiry",
  },
  masterplan: {
    title: "Masterplan",
    intro: "Select a plot on the map to see its details.",
    filterLabel: "Filter by status",
    filterAll: "All",
    searchLabel: "Search plot number",
    searchPlaceholder: "e.g. A1",
    noSearchResults: "No plots match your search.",
    mapControls: { zoomIn: "Zoom in", zoomOut: "Zoom out", reset: "Reset view" },
    legend: "Legend",
    schematicNote: "Schematic demo layout. Replace with the real site plan.",
    emptyTitle: "No plot selected",
    emptyText: "Choose a plot on the map, or press Tab to move between plots.",
    detailsTitle: "Plot details",
    plotNumber: "Plot number",
    block: "Block",
    area: "Area",
    areaUnit: "m²",
    price: "Price",
    priceOnRequest: "Price on request",
    status: "Status",
    close: "Clear selection",
    inquire: "Ask about this plot",
    inquireDisabledHint: "Plot is not available for new inquiries.",
    summary: "plots shown",
    mapLabel: "Interactive masterplan map",
  },
  footer: {
    rights: "Waleed Masterplan. All rights reserved.",
    demoNote: "Demo content. Not an offer.",
  },
};

export type Dictionary = typeof en;

const ar: Dictionary = {
  meta: {
    title: "مخطط وليد | مخطط توزيع القطع",
    description: "استعرض مخطط وليد، وتعرّف على المشروع وتصفّح توزيع القطع الاسترشادي.",
  },
  brand: { name: "مخطط وليد", tagline: "مخطط توزيع القطع" },
  nav: { home: "الرئيسية", project: "عن المشروع", masterplan: "المخطط العام", contact: "تواصل معنا", label: "التنقل الرئيسي" },
  lang: { switchTo: "English", switchLabel: "التبديل إلى الإنجليزية" },
  demo: {
    badge: "بيانات تجريبية",
    note: "القطع والمساحات والحالات والمخطط المعروض هنا بيانات نموذجية وليست معلومات حقيقية عن المشروع.",
  },
  status: { available: "متاحة", reserved: "محجوزة", sold: "مباعة" },
  home: {
    heroTitle: "اختر قطعتك على المخطط العام",
    heroText:
      "استعرض التوزيع التخطيطي، وتعرّف على تفاصيل القطع، وأرسل استفسارك إلى فريق المشروع.",
    ctaPrimary: "افتح المخطط العام",
    ctaSecondary: "تواصل مع فريق المبيعات",
    ctaProject: "تعرّف على المشروع",
    mapCaption: "مخطط تخطيطي تجريبي وليس المخطط الفعلي للموقع.",
    overviewTitle: "عن المشروع",
    overviewText: "ستُعرض هنا معلومات المشروع وموقعه وأبرز تفاصيله بعد اعتمادها من فريق المشروع.",
    factsTitle: "معلومات المشروع",
    facts: [
      { label: "الموقع", value: "سيُضاف لاحقًا" },
      { label: "المساحة الإجمالية", value: "سيُضاف لاحقًا" },
      { label: "عدد القطع", value: "سيُضاف لاحقًا" },
      { label: "موعد التسليم", value: "سيُضاف لاحقًا" },
    ],
    availabilityTitle: "توفر القطع",
    availabilityText: "الأعداد التالية محسوبة من البيانات التجريبية.",
    plotsSuffix: "قطعة",
    contactTitle: "تحدث مع فريق المبيعات",
    contactText:
      "يمكنك استخدام نموذج الاستفسار أدناه للتواصل مع فريق المشروع. ستُضاف بيانات التواصل الرسمية عند توفرها.",
    contactCta: "بيانات التواصل قريبًا",
    inquiryForm: {
      title: "أرسل استفسارك",
      name: "الاسم الكامل",
      email: "البريد الإلكتروني",
      phone: "رقم الجوال (اختياري)",
      message: "نص الاستفسار",
      submit: "إرسال الاستفسار",
      privacy: "تُستخدم بياناتك للرد على هذا الاستفسار فقط.",
    },
  },
  project: {
    title: "عن المشروع",
    intro: "تعرّف أكثر على المشروع ورؤيته ومعلوماته الأساسية.",
    aboutTitle: "نبذة عن المشروع",
    aboutText: "سيُستكمل تعريف المشروع بالمعلومات المعتمدة عن رؤيته وموقعه ومميزاته.",
    factsTitle: "معلومات أساسية",
    contactTitle: "تحتاج معلومات إضافية؟",
    contactText: "أرسل استفسارك وسيتواصل معك فريق المشروع.",
    contactCta: "إرسال استفسار",
  },
  masterplan: {
    title: "المخطط العام",
    intro: "اختر قطعة على الخريطة لعرض تفاصيلها.",
    filterLabel: "التصفية حسب الحالة",
    filterAll: "الكل",
    searchLabel: "البحث برقم القطعة",
    searchPlaceholder: "مثال: A1",
    noSearchResults: "لا توجد قطع تطابق البحث.",
    mapControls: { zoomIn: "تكبير", zoomOut: "تصغير", reset: "إعادة ضبط العرض" },
    legend: "دليل الألوان",
    schematicNote: "مخطط تخطيطي تجريبي. يُستبدل بالمخطط الفعلي للموقع.",
    emptyTitle: "لم تُحدد قطعة",
    emptyText: "اختر قطعة على الخريطة، أو استخدم مفتاح Tab للتنقل بين القطع.",
    detailsTitle: "تفاصيل القطعة",
    plotNumber: "رقم القطعة",
    block: "المجموعة",
    area: "المساحة",
    areaUnit: "م²",
    price: "السعر",
    priceOnRequest: "السعر عند الطلب",
    status: "الحالة",
    close: "إلغاء التحديد",
    inquire: "استفسر عن هذه القطعة",
    inquireDisabledHint: "هذه القطعة غير متاحة للاستفسارات الجديدة.",
    summary: "قطعة معروضة",
    mapLabel: "خريطة المخطط العام التفاعلية",
  },
  footer: {
    rights: "مخطط وليد. جميع الحقوق محفوظة.",
    demoNote: "محتوى تجريبي وليس عرضًا تجاريًا.",
  },
};

const dictionaries: Record<Locale, Dictionary> = { en, ar };

export const getDictionary = (locale: Locale): Dictionary => dictionaries[locale];
