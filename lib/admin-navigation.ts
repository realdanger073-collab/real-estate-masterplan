export const adminSections = {
  overview: "نظرة عامة",
  plots: "الأراضي والعقارات",
  masterplan: "المخطط التفاعلي",
  media: "الصور والوسائط",
  content: "الخدمات والعروض",
  inquiries: "الاستفسارات والعملاء",
  settings: "الشركة والتواصل",
  audit: "سجل التغييرات",
};
export type AdminSection = keyof typeof adminSections;

export function getAdminSection(value?: string): AdminSection {
  return value && Object.hasOwn(adminSections, value) ? value as AdminSection : "overview";
}
