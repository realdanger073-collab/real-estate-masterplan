export const adminSections = {
  quotes: "عروض الأسعار",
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

export const salesSections = ["inquiries", "plots", "quotes", "purchaseInterest", "partnerships"] as const satisfies readonly AdminSection[];
export function canOpenSalesSection(section: AdminSection) { return (salesSections as readonly AdminSection[]).includes(section); }

export function getAdminSection(value?: string): AdminSection {
  return value && Object.hasOwn(adminSections, value) ? value as AdminSection : "overview";
}
