import { expect, test } from "@playwright/test";

test("document CSP matches its inline scripts and uses a fresh nonce per request", async ({ page, request }) => {
  const header = process.env.AWAED_CSP_MODE === "enforce"
    ? "content-security-policy"
    : "content-security-policy-report-only";
  const first = await request.get("/ar", { headers: { "x-nonce": "caller-provided" } });
  expect(first.ok()).toBeTruthy();
  const policy = first.headers()[header];
  expect(policy).toBeTruthy();
  const scriptPolicy = policy.split(";").find((directive) => directive.trimStart().startsWith("script-src"));
  expect(scriptPolicy).toBeTruthy();
  expect(scriptPolicy).not.toContain("'unsafe-inline'");
  const nonce = scriptPolicy?.match(/'nonce-([^']+)'/)?.[1];
  expect(nonce).toBeTruthy();
  expect(nonce).not.toBe("caller-provided");
  expect(first.headers()["cache-control"]).toContain("no-store");
  expect(await first.text()).toContain('nonce="' + nonce + '"');

  const violations: string[] = [];
  await page.exposeFunction("recordCspViolation", (directive: string) => violations.push(directive));
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (event) => {
      if (event.effectiveDirective.startsWith("script-src")) {
        void (window as typeof window & { recordCspViolation?: (directive: string) => void })
          .recordCspViolation?.(event.effectiveDirective);
      }
    });
  });
  const usedNonces = new Set([nonce]);
  for (const route of ["/ar", "/riwa2", "/admin/login"]) {
    const response = await page.goto(route);
    expect(response?.ok()).toBeTruthy();
    const current = response?.headers()[header].match(/'nonce-([^']+)'/)?.[1];
    expect(current).toBeTruthy();
    expect(usedNonces.has(current)).toBeFalsy();
    usedNonces.add(current);
    const scripts = await page.locator("script:not([src])").evaluateAll((items) =>
      items.filter((script) => script.textContent?.trim()).map((script) => (script as HTMLScriptElement).nonce));
    expect(scripts.length).toBeGreaterThan(0);
    expect(scripts.every((value) => value === current)).toBeTruthy();
  }
  await page.getByRole("link", { name: "نسيت كلمة المرور؟" }).click();
  await expect(page).toHaveURL(/\/admin\/forgot-password$/);
  expect(violations).toEqual([]);
});
