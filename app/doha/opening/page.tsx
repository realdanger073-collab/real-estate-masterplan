import { redirect } from "next/navigation";

export default async function DohaOpeningPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const { lang } = await searchParams;
  redirect(lang === "en" ? "/en/projects/doha-hills" : "/doha");
}
