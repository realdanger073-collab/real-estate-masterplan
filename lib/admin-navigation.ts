export const adminSections = {
  overview: "نظرة عامة",
  projects: "المشاريع",
  interest: "اهتمام العملاء",
  marketing: "الحملات والمؤثرون",
  pricing: "التسعير المبدئي",
  plots: "الأراضي والعقارات",
  masterplan: "المخطط التفاعلي",
  media: "الصور والوسائط",
  content: "الخدمات والعروض",
  inquiries: "الاستفسارات والعملاء",
  purchaseInterest: "رغبات الشراء",
  clients: "إدارة العملاء",
  resale: "إعادة البيع",
  partnerships: "الشراكات العقارية",
  openingInvitations: "دعوات الافتتاح",
  guestInvitations: "دعوات العملاء والزوار",
  invitations: "دعوات الموظفين",
  settings: "الشركة والتواصل",
  complaints: "الشكاوى",
  licenses: "التراخيص والامتثال",
  audit: "سجل التغييرات",
};
export type AdminSection = keyof typeof adminSections;

export function getAdminSection(value?: string): AdminSection {
  return value && Object.hasOwn(adminSections, value) ? value as AdminSection : "overview";
}
