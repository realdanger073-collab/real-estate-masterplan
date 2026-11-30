import { DurableObject } from "cloudflare:workers";

const WINDOW_KEY = "window";

export class PreviewRateLimiter extends DurableObject {
  consume(windowSeconds, maxRequests) {
    return this.ctx.storage.transaction(async (txn) => {
      const now = Date.now();
      const window = await txn.get(WINDOW_KEY);
      if (!window || now >= window.expiresAt) {
        const expiresAt = now + windowSeconds * 1000;
        await txn.put(WINDOW_KEY, { count: 1, expiresAt });
        await txn.setAlarm(expiresAt);
        return { allowed: true, configured: true };
      }

      if (window.count >= maxRequests) {
        return {
          allowed: false,
          configured: true,
          retryAfterSeconds: Math.ceil((window.expiresAt - now) / 1000),
        };
      }

      await txn.put(WINDOW_KEY, { ...window, count: window.count + 1 });
      return { allowed: true, configured: true };
    });
  }

  async alarm() {
    await this.ctx.storage.transaction(async (txn) => {
      const window = await txn.get(WINDOW_KEY);
      if (!window) return;
      if (Date.now() >= window.expiresAt) await txn.delete(WINDOW_KEY);
      else await txn.setAlarm(window.expiresAt);
    });
  }
}
