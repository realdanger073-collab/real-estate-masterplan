import "server-only";
import { createHash, createHmac } from "node:crypto";
import { headers } from "next/headers";
import { getCloudflareContext } from "@opennextjs/cloudflare";

type RateLimitResult =
  | { allowed: true; configured: boolean }
  | { allowed: false; configured: boolean; retryAfterSeconds: number };

type RateLimitPolicy = {
  scope: "inquiry" | "admin-login" | "admin-recovery" | "property-interest" | "marketing" | "complaint";
  windowSeconds: number;
  maxRequests: number;
};

type PreviewRateLimitBinding = {
  getByName(name: string): {
    consume(windowSeconds: number, maxRequests: number): Promise<RateLimitResult>;
  };
};

const INQUIRY_POLICY: RateLimitPolicy = {
  scope: "inquiry",
  windowSeconds: 60 * 60,
  maxRequests: 5,
};
const ADMIN_LOGIN_POLICY: RateLimitPolicy = {
  scope: "admin-login",
  windowSeconds: 15 * 60,
  maxRequests: 5,
};

const incrementScript = `
local count = redis.call("INCR", KEYS[1])
if count == 1 then
  redis.call("EXPIRE", KEYS[1], ARGV[1])
end
local ttl = redis.call("TTL", KEYS[1])
return { count, ttl }
`;

function getClientAddress(headerStore: Headers): string | null {
  // Cloudflare overwrites CF-Connecting-IP at the edge. Prefer it over
  // generic forwarding headers, which may contain client-supplied values.
  const cloudflareIp = headerStore.get("cf-connecting-ip")?.trim();
  if (cloudflareIp && cloudflareIp.length <= 64) return cloudflareIp;

  // Local/alternate trusted reverse-proxy fallback. Do not trust the
  // left-most X-Forwarded-For value: clients can inject it.
  if (process.env.NODE_ENV === "production") return null;
  const realIp = headerStore.get("x-real-ip")?.trim();
  if (realIp && realIp.length <= 64) return realIp;
  return null;
}

async function checkRateLimit(policy: RateLimitPolicy): Promise<RateLimitResult> {
  if (process.env.AWAED_RATE_LIMIT_BACKEND === "durable-object") {
    const { env } = getCloudflareContext();
    const binding = (env as { PREVIEW_RATE_LIMITER?: PreviewRateLimitBinding }).PREVIEW_RATE_LIMITER;
    if (!binding) throw new Error("Preview rate limit binding is unavailable");

    const address = (await headers()).get("cf-connecting-ip")?.trim();
    if (!address || address.length > 64) {
      return { allowed: false, configured: true, retryAfterSeconds: policy.windowSeconds };
    }
    const digest = createHash("sha256").update(address).digest("hex");
    return binding.getByName(`${policy.scope}:${digest}`).consume(policy.windowSeconds, policy.maxRequests);
  }

  const url = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  // All protected operations fail closed when production rate limiting is missing.
  if (!url || !token) {
    if (process.env.NODE_ENV === "production") {
      return { allowed: false, configured: false, retryAfterSeconds: policy.windowSeconds };
    }
    return { allowed: true, configured: false };
  }

  const address = getClientAddress(await headers());
  if (!address) {
    return { allowed: false, configured: true, retryAfterSeconds: policy.windowSeconds };
  }

  const digest = createHmac("sha256", token).update(address).digest("hex");
  const key = "awaed-real-estate:" + policy.scope + "-rate:" + digest;
  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify(["EVAL", incrementScript, "1", key, String(policy.windowSeconds)]),
    cache: "no-store",
    signal: AbortSignal.timeout(4000),
  });
  if (!response.ok) throw new Error("Rate limit service unavailable");

  const payload = await response.json() as { result?: [number, number] | null; error?: string };
  if (payload.error || !Array.isArray(payload.result)) throw new Error("Invalid rate limit response");
  const [count, ttl] = payload.result;
  if (!Number.isFinite(count) || !Number.isFinite(ttl)) throw new Error("Invalid rate limit counters");

  return count <= policy.maxRequests
    ? { allowed: true, configured: true }
    : { allowed: false, configured: true, retryAfterSeconds: Math.max(1, ttl) };
}

export function checkInquiryRateLimit(): Promise<RateLimitResult> {
  return checkRateLimit(INQUIRY_POLICY);
}

export function checkAdminLoginRateLimit(): Promise<RateLimitResult> {
  return checkRateLimit(ADMIN_LOGIN_POLICY);
}

export function checkAdminRecoveryRateLimit(): Promise<RateLimitResult> {
  return checkRateLimit({ ...ADMIN_LOGIN_POLICY, scope: "admin-recovery" });
}

export function checkPropertyInterestRateLimit(): Promise<RateLimitResult> {
  return checkRateLimit({ scope: "property-interest", windowSeconds: 300, maxRequests: 24 });
}

export function checkMarketingRateLimit(): Promise<RateLimitResult> {
  return checkRateLimit({scope:"marketing",windowSeconds:300,maxRequests:30});
}

export function checkComplaintRateLimit(){return checkRateLimit({scope:"complaint",windowSeconds:600,maxRequests:8});}
