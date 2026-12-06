import { CustomerRequestsAdmin } from "@/components/CustomerRequestsAdmin";

export default async function PartnershipsPage({ searchParams }: { searchParams: Promise<{ id?: string; q?: string; status?: string; unread?: string; page?: string }> }) {
  return <CustomerRequestsAdmin category="partnership" {...await searchParams} />;
}
