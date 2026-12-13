const base = (process.env.SMOKE_BASE_URL || "http://localhost:3000").replace(/\/$/, "");

const isHostedPreview = new URL(base).hostname === "awaed-real-estate-preview.realdanger073.workers.dev";
const expectNoIndex = isHostedPreview || process.env.SMOKE_EXPECT_NOINDEX !== "0";
const requirePublishedProject = process.env.SMOKE_REQUIRE_PROJECT_REDIRECT === "1"
  || new URL(base).hostname === "awaed-real-estate-preview.realdanger073.workers.dev";

const routes = [
  { path: "/", accepts: (status) => status >= 300 && status < 400, label: "locale redirect" },
  { path: "/ar", expected: 200, label: "Arabic home" },
  { path: "/en", expected: 200, label: "English home" },
  { path: "/masterplan", expected: 307, redirectTarget: "/ar/masterplan", label: "Legacy masterplan link" },
  { path: "/ar/masterplan", expected: 200, label: "Arabic masterplan" },
  { path: "/en/masterplan", expected: 200, label: "English masterplan" },
{ path: "/ar/gallery", expected: 200, label: "Arabic gallery" },
{ path: "/en/gallery", expected: 200, label: "English gallery" },
  { path: "/ar/project", expected: 307, projectTarget: "/ar/projects/doha-hills", catalogTarget: "/ar/projects", label: "Arabic legacy project" },
  { path: "/ar/projects", expected: 200, label: "Arabic projects" },
  { path: "/en/project", expected: 307, projectTarget: "/en/projects/doha-hills", catalogTarget: "/en/projects", label: "English legacy project" },
  { path: "/en/projects", expected: 200, label: "English projects" },
  { path: "/ar/properties", expected: 200, label: "Arabic properties" },
  { path: "/en/properties", expected: 200, label: "English properties" },
  { path: "/ar/services", expected: 200, label: "Arabic services" },
  { path: "/en/services", expected: 200, label: "English services" },
  { path: "/ar/offers", expected: 200, label: "Arabic offers" },
  { path: "/en/offers", expected: 200, label: "English offers" },
  { path: "/ar/about", expected: 200, label: "Arabic about" },
  { path: "/en/about", expected: 200, label: "English about" },
  ...["ar","en"].flatMap(locale=>["legal/privacy","legal/terms","legal/intellectual-property","complaints","advertisers"].map(path=>({path:`/${locale}/${path}`,expected:200,label:"Compliance page"}))),
  ...(isHostedPreview ? ["ar", "en"].flatMap(locale => [
    { path: `/${locale}/regulator-review`, expected: 200, label: "Isolated regulator review" },
    { path: `/${locale}/regulator-review/login`, expected: 200, label: "Reviewer login", reviewerLogin: true },
    { path: `/${locale}/regulator-review/workspace`, accepts: status => status === 404 || status === 200, label: "Guest reviewer workspace denied", reviewerDenied: true },
  ]) : []),
  { path: "/admin/licenses", accepts: status => status === 200 || (isHostedPreview ? status === 307 : status === 404), label: "Guest license register denied", licenseDenied: true },
  { path: "/doha", expected: 200, label: "standalone Doha Hills page" },
  { path: "/doha_pdf", expected: 200, label: "standalone Doha Hills campaign page" },
  { path: "/doha/opening", expected: 307, redirectTarget: "/doha", label: "legacy Doha link redirects to project" },
  { path: "/doha/opening?lang=en", expected: 307, redirectTarget: "/en/projects/doha-hills", label: "English legacy Doha link redirects to project" },
  { path: "/ar/stations/al-bashayer", expected: process.env.SMOKE_BASHAYER_VISIBLE === "1" ? 200 : 404, label: "Al Bashayer visibility" },
  { path: "/en/stations/dhahban", expected: 200, label: "Dhahban station sale" },
  { path: "/ar/upcoming/riwa-1", expected: 200, label: "Arabic Riwa 1 interest page" },
  { path: "/en/upcoming/riwa-2", expected: 200, label: "English Riwa 2 interest page" },
  { path: "/invite", expected: 200, label: "private invitation landing page" },
  { path: "/admin/guest-invitations", accepts: status => status === 200 || status === 307, label: "guest redirect from invitation management" },
  { path: "/admin/login", expected: 200, label: "admin login page" },
  { path: "/admin/forgot-password", expected: 200, label: "admin password recovery request page" },
  { path: "/admin/auth/recovery", expected: 307, label: "recovery callback without a code redirects" },
  { path: "/admin/inquiries/export", expected: 307, label: "guest CSV export redirect" },
  { path: "/robots.txt", expected: 200, label: "robots policy" },
  { path: "/sitemap.xml", expected: 200, label: "XML sitemap" },
  { path: "/manifest.webmanifest", expected: 200, label: "web app manifest" },
  { path: "/api/health", expected: 200, label: "health endpoint" },
];

const requestTimeoutMs = 30000;
// Complete streamed responses before starting the next route; headers alone are not completion.
const fetchRoute = async (url) => {
  const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(requestTimeoutMs) });
  const body = await response.arrayBuffer();
  const text = () => Promise.resolve(new TextDecoder().decode(body));
  return { status: response.status, headers: response.headers, text, json: async () => JSON.parse(await text()) };
};

let failed = false;

for (const route of routes) {
  try {
    const response = await fetchRoute(new URL(route.path, base));
    const acceptable = route.accepts
      ? route.accepts(response.status)
      : response.status === route.expected;

    if (!acceptable) {
      failed = true;
      console.error(`FAIL ${route.path} (${route.label}) — expected ${route.expected ?? "3xx redirect"}, received HTTP ${response.status}`);
      continue;
    }

    if (route.path === "/admin/guest-invitations") {
      const redirectsToLogin = response.status === 307
        ? new URL(response.headers.get("location") ?? "/", base).pathname === "/admin/login"
: /NEXT_REDIRECT;replace;\/admin\/login(?:\?error=configuration)?;307;/.test(await response.text());
      if (!redirectsToLogin) throw new Error("Guests must be directed to the admin login.");
    }

    if (route.reviewerLogin) {
      const body = await response.text();
      if (!body.includes('name="email"') || !body.includes('name="password"') || !/noindex/i.test(response.headers.get("x-robots-tag") || "")) throw new Error("Reviewer login form or preview isolation missing");
    }
    if (route.reviewerDenied) {
      const body = await response.text();
      if (response.status !== 404 && !body.includes("NEXT_HTTP_ERROR_FALLBACK;404")) throw new Error("Unauthenticated reviewer workspace did not reject access");
      if (body.includes('name="locale"') && body.includes("Isolated reviewer workspace")) throw new Error("Private reviewer workspace visible");
    }
    if (route.licenseDenied) {
      const body = response.status === 200 ? await response.text() : "";
      const denied = isHostedPreview
        ? response.status === 307
          ? new URL(response.headers.get("location") ?? "/", base).pathname === "/admin/login"
          : /NEXT_REDIRECT;replace;\/admin\/login(?:\?error=configuration)?;307;/.test(body)
        : response.status === 404 || body.includes("NEXT_HTTP_ERROR_FALLBACK;404");
      if (!denied) throw new Error("Guest reached license register without login");
      if (body.includes('name="reference"')) throw new Error("Private license form visible");
    }

    if (route.redirectTarget) {
      const location = response.headers.get("location");
      const target = location && new URL(location, base);
      if (!target || target.origin !== new URL(base).origin || target.pathname !== route.redirectTarget) throw new Error("Unexpected redirect");
    }

    if (route.projectTarget && response.status === 307) {
      const location = response.headers.get("location");
      const target = location && new URL(location, base);
      const validPath = target && (target.pathname === route.projectTarget || (!requirePublishedProject && target.pathname === route.catalogTarget));
      if (!validPath || target.origin !== new URL(base).origin) throw new Error("Unexpected project redirect");
      const destination = await fetchRoute(target);
      if (destination.status !== 200) throw new Error(`Project destination returned HTTP ${destination.status}`);
    } else if (route.projectTarget && requirePublishedProject) {
      throw new Error("Published preview project must redirect to its detail page");
    }

    if (route.path === "/api/health") {
      const contentType = response.headers.get("content-type") || "";
      let payload;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }
      if (!contentType.includes("application/json") || payload?.status !== "ok" || payload?.service !== "awaed-real-estate") {
        failed = true;
        console.error("FAIL /api/health — response did not match the expected JSON health contract.");
        continue;
      }
    }

    if (route.path === "/admin/inquiries/export") {
      const location = response.headers.get("location");
      const target = location && new URL(location, base);
      if (!target || target.origin !== new URL(base).origin || target.pathname !== "/admin/login") {
        failed = true;
        console.error("FAIL /admin/inquiries/export — guests must be directed to the admin login.");
        continue;
      }
    }

    if (route.path === "/sitemap.xml") {
      const body = await response.text();
      if (!body.includes("<urlset") || !body.includes("/ar") || !body.includes("/en")) {
        failed = true;
        console.error("FAIL /sitemap.xml — missing URL-set or localized routes.");
        continue;
      }
    }

    if (route.path === "/robots.txt") {
      const body = await response.text();
      const hasSitemap = /^sitemap:/im.test(body);
      const blocked = /^user-agent:\s*\*$/im.test(body) && /^disallow:[ \t]*\/[ \t]*$/im.test(body);
      if (expectNoIndex ? !blocked || hasSitemap : !hasSitemap) {
        failed = true;
        console.error(expectNoIndex ? "FAIL /robots.txt — preview must disallow crawling and omit the sitemap declaration." : "FAIL /robots.txt — sitemap declaration is missing.");
        continue;
      }
    }

    if (expectNoIndex && route.path === "/ar" && !/\bnoindex\b/i.test(response.headers.get("x-robots-tag") || "")) {
      failed = true;
      console.error("FAIL /ar — preview must send the noindex header.");
      continue;
    }

    if (isHostedPreview && ["/ar", "/en", "/admin/login", "/doha", "/doha_pdf"].includes(route.path)) {
      const csp = response.headers.get("content-security-policy") || "";
      const report = response.headers.get("content-security-policy-report-only") || "";
      if (!csp.includes("object-src 'none'") || !csp.includes("frame-ancestors 'none'") || !report.includes("default-src 'self'") || !/max-age=86400/i.test(response.headers.get("strict-transport-security") || "")) throw new Error("Preview security headers missing");
    }
    console.log(`PASS ${route.path} — HTTP ${response.status} (${route.label})`);
  } catch (error) {
    failed = true;
    console.error(`FAIL ${route.path} — ${error instanceof Error ? error.message : "request failed"}`);
  }
}

if (failed) process.exitCode = 1;
else console.log("Route smoke checks passed: expected HTTP statuses, health JSON, sitemap, and robots policy verified.");
