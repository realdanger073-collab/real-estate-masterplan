import { DOHA_PROJECT } from "@/lib/parcel-plan";

export const demandProjects = {
  [DOHA_PROJECT]: { ar: "الدوحة هيلز", en: "Doha Hills" },
  "riwa-1": { ar: "رواء 1", en: "Riwa 1" },
  "riwa-2": { ar: "رواء 2", en: "Riwa 2" },
};
export const partnershipTypes = {
  development: { ar: "تطوير عقاري", en: "Development" },
  marketing: { ar: "تسويق عقاري", en: "Marketing" },
  both: { ar: "تطوير وتسويق", en: "Development and marketing" },
};
export type DemandProject = keyof typeof demandProjects;
export type PartnershipType = keyof typeof partnershipTypes;
