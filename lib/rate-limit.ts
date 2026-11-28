import { createHash } from "node:crypto";
import { headers } from "next/headers";

const WINDOW_SECONDS = 60 * 60;
const MAX_REQUESTS = 5;

type RateLimitResult =
  | { allowed: true; configured: boolean }
  | { allowed: false; configured: true; retryAfterSeconds: number };

const incrementScript = `
local count = redis.call("INCR", KEYS[1])
if count == 1 then
  redis.call("EXPIRE", KEYS[1], ARGV[1])
end
local ttl = redis.call("TTL", KEYS[1])
return { count, ttl }
`;

function getClientAddress(headerStore: Headers): string | null {
  const realIp = headerStore.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  // Trust this fallback only when the deployment proxy overwrites the header.
  return headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
}

export async function checkInquiryRateLimit(): Promise<RateLimitResult> {
  const url = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  // Protection is inactive until both server-only secrets are configured.
  if (!url || !token) return { allowed: true, configured: false };

  const address = getClientAddress(await headers());
  if (!address) return { allowed: false, configured: true, retryAfterSeconds: WINDOW_SECONDS };

  const digest = createHash("sha256").update(address).digest("hex");
  const key = "waleed-masterplan:inquiry-rate:" + digest;
  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify(["EVAL", incrementScript, "1", key, String(WINDOW_SECONDS)]),
    cache: "no-store",
    signal: AbortSignal.timeout(4000),
  });
  if (!response.ok) throw new Error("Rate limit service unavailable");

  const payload = await response.json() as { result?: [number, number] | null; error?: string };
  if (payload.error || !Array.isArray(payload.result)) throw new Error("Invalid rate limit response");
  const [count, ttl] = payload.result;
  if (!Number.isFinite(count) || !Number.isFinite(ttl)) throw new Error("Invalid rate limit counters");

  return count <= MAX_REQUESTS
    ? { allowed: true, configured: true }
    : { allowed: false, configured: true, retryAfterSeconds: Math.max(1, ttl) };
}