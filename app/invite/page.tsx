import Image from "next/image";
import { GuestInvitation } from "./GuestInvitation";

export const metadata = {
  title: "دعوة خاصة من عوايد العقارية",
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};

export default function InvitationPage() {
  return (
    <main lang="ar" dir="rtl" className="grid min-h-screen place-items-center bg-ink px-5 py-12">
      <article className="w-full max-w-xl space-y-5 rounded-2xl border-t-4 border-brass bg-white p-8 text-ink">
        <Image src="/awaed-logo.webp" alt="عوايد العقارية" width={48} height={61} unoptimized />
        <h1 className="text-3xl font-bold">دعوة خاصة</h1>
        <GuestInvitation />
      </article>
    </main>
  );
}
