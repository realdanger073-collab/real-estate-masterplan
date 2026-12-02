import { CustomerRequestsAdmin } from "@/components/CustomerRequestsAdmin";

export default async function PurchaseInterestPage({ searchParams }: { searchParams: Promise<{ project?: string }> }) {
  return <CustomerRequestsAdmin category="interest" project={(await searchParams).project} />;
}
