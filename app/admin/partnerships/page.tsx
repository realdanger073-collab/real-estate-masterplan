import { CustomerRequestsAdmin } from "@/components/CustomerRequestsAdmin";

export default async function PartnershipsPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  return <CustomerRequestsAdmin category="partnership" id={(await searchParams).id} />;
}
