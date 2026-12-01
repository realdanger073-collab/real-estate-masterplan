import { checkPropertyInterestRateLimit } from "@/lib/rate-limit";
import { getPreviewInterest } from "@/lib/property-interest";
import { dohaReferenceNumber } from "@/lib/doha-draft-id";
import { isAwaedPreview } from "@/lib/preview-site";
import { object } from "@/lib/parcel-plan";
import { propertyIdPattern } from "@/lib/property-selection";
import { createPublicClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const ack = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  if (request.headers.get("sec-fetch-site") !== "same-origin" ||
      request.headers.get("origin") !== new URL(request.url).origin) return ack();
  const interest = getPreviewInterest();
  if (!interest) return ack();
  const length = Number(request.headers.get("content-length"));
  if (length < 1 || length > 200 || request.headers.get("content-type") !== "application/json") return ack();
  try {
    const { id, event } = object(await request.json()) ?? {};
    if (typeof id !== "string" || !propertyIdPattern.test(id) || (event !== "view" && event !== "whatsapp")) return ack();
    if (!(await checkPropertyInterestRateLimit()).allowed) return ack();
    if (isAwaedPreview() && dohaReferenceNumber(id) !== null) {
      await interest.record(id, event);
      return ack();
    }
    const { data, error } = await createPublicClient().from("plots").select("id").eq("id", id).eq("is_published", true).eq("is_demo", false).maybeSingle();
    if (!error && data) await interest.record(data.id, event);
  } catch {
    console.warn("Property interest event could not be recorded");
  }
  return ack();
}
