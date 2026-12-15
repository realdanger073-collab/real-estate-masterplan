import { createHmac } from "node:crypto";

export type RateLimitResult =
  | { allowed: true; configured: boolean }
  | { allowed: false; configured: boolean; retryAfterSeconds: number };

export type DurableRateLimitBinding = {
  getByName(name: string): {
    consume(windowSeconds: number, maxRequests: number): Promise<RateLimitResult>;
  };
};

type Policy = { scope: string; windowSeconds: number; maxRequests: number };
type Options = { address: string | null; binding?: DurableRateLimitBinding; signingKey?: string };

export async function consumeDurableRateLimit(options: Options, policy: Policy): Promise<RateLimitResult> {
  const { address, binding, signingKey } = options;
  const deny = (configured: boolean): RateLimitResult => ({
    allowed: false, configured, retryAfterSeconds: policy.windowSeconds,
  });
  if (!binding || !signingKey || signingKey.length < 32) return deny(false);
  if (!address || address.length > 64) return deny(true);
  try {
    // Domain-separated keyed digest: the raw client address is never stored in a namespace name.
    const digest = createHmac("sha256", signingKey).update("awaed-rate-limit-v1\0" + address).digest("hex");
    const result = await binding.getByName(policy.scope + ":" + digest)
      .consume(policy.windowSeconds, policy.maxRequests);
    if (result?.configured !== true) return deny(false);
    if (result.allowed === true) return { allowed: true, configured: true };
    if (result.allowed === false && Number.isInteger(result.retryAfterSeconds) &&
        result.retryAfterSeconds >= 1 && result.retryAfterSeconds <= policy.windowSeconds) {
      return { allowed: false, configured: true, retryAfterSeconds: result.retryAfterSeconds };
    }
    return deny(false);
  } catch {
    return deny(false);
  }
}
