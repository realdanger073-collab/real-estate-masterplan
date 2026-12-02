export const clientStages = { potential: "محتمل", serious: "جاد", purchased: "أتم الشراء" };
export const resaleStages = { requested: "طلب جديد", reviewing: "قيد المراجعة", approved: "موافقة المالك موثقة", closed: "مغلق" };
export const uuidPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

export type Customer = {
  name: string; phone: string; email: string; project: string; budget: number | null;
  area: number | null; propertyType: string; requirements: string; plots: string;
  stage: keyof typeof clientStages; assignedTo: string; notes: string; followup: string;
  vip: boolean; contacts: { date: string; note: string }[];
};

export type Resale = {
  owner: string; phone: string; email: string; plotId: string; project: string;
  plot: string; block: string; previousPurchase: string; askingPrice: number | null;
  stage: keyof typeof resaleStages; notes: string;
};

export function matchesCustomer(customer: Customer, candidate: { project: string; price: number | null; area: number }) {
  return customer.project === candidate.project && candidate.price !== null &&
    (customer.budget === null || candidate.price <= customer.budget) &&
    (customer.area === null || candidate.area >= customer.area) &&
    (customer.budget !== null || customer.area !== null);
}
