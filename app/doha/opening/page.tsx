import { redirect } from "next/navigation";
import { appendPublicQuery } from "@/lib/public-query";

export default async function DohaOpeningPage({
  searchParams,
}: {
  searchParams: Promise<Record<string,string|string[]|undefined>>;
}) {
  const query = await searchParams;
  redirect(appendPublicQuery(query.lang === "en" ? "/en/projects/doha-hills" : "/doha", query));
}
