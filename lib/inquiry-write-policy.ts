// Official and isolated Preview origins use the private writer, never a public insert.
export function inquiryWriterMode(siteUrl: string | undefined, databaseUrl: string | undefined, nodeEnv: string | undefined, localFixture: string | undefined): "private" | "legacy" | "blocked" {
  if (siteUrl?.trim() === "https://awaedreal.sa") {
    return databaseUrl?.trim() === "https://vactyvjgpemngcjnzadr.supabase.co" ? "private" : "blocked";
  }
  if (siteUrl?.trim() === "https://awaed-real-estate-preview.realdanger073.workers.dev") {
    return databaseUrl?.trim() === "https://kjajmbhuntdouhockaao.supabase.co" ? "private" : "blocked";
  }
  if (nodeEnv === "development" && localFixture === "1" && siteUrl === "http://127.0.0.1:13100") {
    return databaseUrl === "http://127.0.0.1:13912" ? "private" : "blocked";
  }
  return "legacy";
}
