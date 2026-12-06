import "server-only";
import type { requireSales } from "@/lib/supabase/sales-auth";
import { uuidPattern, type Customer } from "@/lib/customer-records";

export type QuoteCustomer = { reference: string; name: string; phone: string; email: string };

export async function readQuoteCustomer(supabase: Awaited<ReturnType<typeof requireSales>>["supabase"], reference: string): Promise<QuoteCustomer | null> {
  const [source, id, extra] = reference.split(":");
  if (extra !== undefined || !uuidPattern.test(id ?? "")) return null;
  if (source === "crm") {
    const { data, error } = await supabase.from("project_content").select("value").eq("key", reference).maybeSingle();
    const customer = data?.value as Partial<Customer> | undefined;
    if (error || !customer?.name) return null;
    return { reference, name: customer.name, phone: customer.phone ?? "", email: customer.email ?? "" };
  }

  const table = source === "request" ? "customer_requests" : source === "inquiry" ? "inquiries" : null;
  if (!table) return null;
  const { data, error } = await supabase.from(table).select("name,phone,email").eq("id", id).maybeSingle();
  if (error || !data?.name) return null;
  return { reference, name: data.name, phone: data.phone ?? "", email: data.email ?? "" };
}
