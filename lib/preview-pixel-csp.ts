// Preview-only opt-in; never grant vendor script access to the production origin.
export const previewPixelOrigin = "https://awaed-real-estate-preview.realdanger073.workers.dev";
export const previewPixelSources = [
  "https://sc-static.net",
  "https://tr.snapchat.com",
  "https://analytics.tiktok.com",
  "https://anlytics-ipv6.tiktokw.us",
] as const;
export const previewPixelPaths = [
  "/doha", "/doha_pdf", "/riwa1", "/riwa2",
  ...["ar","en"].flatMap(locale => [
    "/"+locale,
    ...["about","services","offers","gallery","masterplan","properties","projects","riwa1","riwa2",
      "projects/doha-hills","projects/riwa-1","projects/riwa-2","projects/al-bashayer","projects/dhahban",
      "upcoming/riwa-1","upcoming/riwa-2","stations/al-bashayer","stations/dhahban"].map(path=>"/"+locale+"/"+path),
  ]),
];
// Keep the dedicated harness outside the normal public analytics path list.
export const previewPixelCspPaths = [...previewPixelPaths, "/api/qa/tracking"];
export function previewPixelCsp(policy:string, origin:string|undefined, flag:string|undefined, path:string):string {
  if(origin!==previewPixelOrigin||flag!=="1"||!previewPixelCspPaths.includes(path))return policy;
  return policy.replace(/(^|;\s*)script-src\s+([^;]+)/, (_match, prefix:string, sources:string) =>
    prefix+"script-src "+[...new Set([...sources.trim().split(/\s+/),...previewPixelSources])].join(" "));
}
