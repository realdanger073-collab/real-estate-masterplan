export function homeRedirectPath(pathname: string, hasAuthCode: boolean, method: string): string | null {
  return pathname === "/" && !hasAuthCode && ["GET","HEAD"].includes(method.toUpperCase()) ? "/ar" : null;
}
export function localeAlternates(locale: "ar" | "en", suffix: string = "") {
  return { canonical: "/" + locale + suffix, languages: { ar: "/ar" + suffix, en: "/en" + suffix, "x-default": "/ar" + suffix } };
}
export function dohaAlternates(locale: "ar" | "en") {
  const languages = { ar: "/doha", en: "/en/projects/doha-hills", "x-default": "/doha" };
  return { canonical: languages[locale], languages };
}
// Reference model for the separately approved edge redirect, not a production setting.
export function officialOriginRedirect(raw: string): string | null {
  const url = new URL(raw);
  if (!["awaedreal.sa","www.awaedreal.sa"].includes(url.hostname)) return null;
  if (url.protocol === "https:" && url.hostname === "awaedreal.sa") return null;
  if (!["http:","https:"].includes(url.protocol)) return null;
  url.protocol = "https:";
  url.hostname = "awaedreal.sa";
  url.port = "";
  return url.href;
}
