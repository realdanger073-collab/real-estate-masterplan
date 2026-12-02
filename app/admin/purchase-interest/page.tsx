import { CustomerRequestsAdmin } from "@/components/CustomerRequestsAdmin";

export default async function PurchaseInterestPage({ searchParams }: { searchParams: Promise<{ project?: string; id?: string }> }) {
  const { project, id } = await searchParams;
  return <CustomerRequestsAdmin category="interest" project={project} id={id} />;
}
