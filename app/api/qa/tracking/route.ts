import { qaHarnessHtml, qaHarnessMode } from "@/lib/preview-tracking-harness";
export const dynamic = "force-dynamic";
const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
};
export async function GET(request: Request) {
  const mode = qaHarnessMode(request.url, process.env.NEXT_PUBLIC_SITE_URL, process.env.AWAED_PREVIEW_QA_HARNESS);
  if (!mode) return new Response("Not found", { status: 404, headers });
  return new Response(qaHarnessHtml(mode), { headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } });
}
