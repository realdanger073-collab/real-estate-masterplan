import type { Metadata } from "next";
import { RiwaProjectPage } from "@/components/RiwaProjectPage";

export const metadata: Metadata = {
  title: "رواء 1",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <RiwaProjectPage projectKey="riwa-1" />;
}
