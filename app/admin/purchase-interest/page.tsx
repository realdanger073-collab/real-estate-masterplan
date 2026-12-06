import { CustomerRequestsAdmin } from "@/components/CustomerRequestsAdmin";

export default async function PurchaseInterestPage({ searchParams }: { searchParams: Promise<{ project?: string; id?: string; q?: string; status?: string; unread?: string; page?: string }> }) {
  return <CustomerRequestsAdmin category="interest" {...await searchParams} />;
}
